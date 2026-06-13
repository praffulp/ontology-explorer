'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import * as d3 from 'd3';
import { Ontology, OntologyClass, OntologyRelationship } from '@/types/ontology';

interface GraphCanvasProps {
  ontology: Ontology;
  onSelectClass: (cls: OntologyClass) => void;
  onSelectRelationship: (rel: OntologyRelationship) => void;
  onDeselect: () => void;
}

export function GraphCanvas({ ontology, onSelectClass, onSelectRelationship, onDeselect }: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const nodePositionsRef = useRef<Map<string, { x: number; y: number, fx?: number | null, fy?: number | null }>>(new Map());

  // Store callbacks in refs to access in D3 events without re-binding
  const callbacksRef = useRef({ onSelectClass, onSelectRelationship, onDeselect, expandedNodes });
  useEffect(() => {
    callbacksRef.current = { onSelectClass, onSelectRelationship, onDeselect, expandedNodes };
  });

  // Keep references to D3 instances so we don't recreate them
  const d3Ref = useRef<{
    simulation: d3.Simulation<any, any> | null;
    g: d3.Selection<SVGGElement, unknown, null, undefined> | null;
    linkGroup: d3.Selection<SVGGElement, unknown, null, undefined> | null;
    nodeGroup: d3.Selection<SVGGElement, unknown, null, undefined> | null;
    zoom: d3.ZoomBehavior<SVGSVGElement, unknown> | null;
    isInitialized: boolean;
  }>({
    simulation: null,
    g: null,
    linkGroup: null,
    nodeGroup: null,
    zoom: null,
    isInitialized: false
  });

  const handleClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === svgRef.current) {
      callbacksRef.current.onDeselect();
    }
  }, []);

  // 1. Initialization and Resize
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || d3Ref.current.isInitialized) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;

    // Clear once on mount
    svg.selectAll('*').remove();

    // Create marker
    svg.append('defs')
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 35)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#4a5568');

    // Create zoom behavior
    const g = svg.append('g');
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom);
    svg.on('dblclick.zoom', null);

    // Groups for links and nodes
    const linkGroup = g.append('g').attr('class', 'links');
    const nodeGroup = g.append('g').attr('class', 'nodes');

    // Create simulation
    const simulation = d3.forceSimulation<any>()
      .force('link', d3.forceLink<any, any>().id((d: any) => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(container.clientWidth / 2, container.clientHeight / 2))
      .force('collision', d3.forceCollide().radius(40));

    d3Ref.current = {
      simulation,
      g,
      linkGroup,
      nodeGroup,
      zoom,
      isInitialized: true
    };

    // Handle resize
    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries.length) return;
      const { width, height } = entries[0].contentRect;
      svg.attr('width', width).attr('height', height);
      if (d3Ref.current.simulation) {
        d3Ref.current.simulation.force('center', d3.forceCenter(width / 2, height / 2));
        d3Ref.current.simulation.alpha(0.3).restart();
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      simulation.stop();
      d3Ref.current.isInitialized = false;
    };
  }, []);

  // 2. Data Update (Join Pattern)
  useEffect(() => {
    if (!d3Ref.current.isInitialized || !d3Ref.current.simulation) return;

    const { simulation, linkGroup, nodeGroup } = d3Ref.current;

    // Determine which nodes to show
    const showAll = expandedNodes.size === 0;
    const visibleNodeIds = new Set<string>();
    
    if (showAll) {
      ontology.classes.forEach((cls) => visibleNodeIds.add(cls.id));
    } else {
      // Show root nodes + expanded nodes + their children
      ontology.classes.forEach((cls) => {
        const isRoot = !ontology.relationships.some((rel) => rel.target === cls.id);
        if (isRoot) visibleNodeIds.add(cls.id);
      });
      
      expandedNodes.forEach((nodeId) => {
        visibleNodeIds.add(nodeId);
        ontology.relationships
          .filter((rel) => rel.source === nodeId)
          .forEach((rel) => visibleNodeIds.add(rel.target));
      });
    }

    // Preserve simulation state for existing nodes
    const existingNodesMap = new Map((simulation.nodes() as any[]).map((n: any) => [n.id, n]));

    const nodesData = ontology.classes
      .filter((cls) => visibleNodeIds.has(cls.id))
      .map((cls) => {
        const existingNode = existingNodesMap.get(cls.id);
        const savedPos = nodePositionsRef.current.get(cls.id);

        return {
          id: cls.id,
          label: cls.label,
          color: cls.meta?.color || '#3b82f6',
          radius: 30,
          data: cls,
          x: existingNode?.x ?? savedPos?.x,
          y: existingNode?.y ?? savedPos?.y,
          vx: existingNode?.vx,
          vy: existingNode?.vy,
          fx: existingNode?.fx ?? savedPos?.fx ?? null,
          fy: existingNode?.fy ?? savedPos?.fy ?? null,
        };
      });

    const linksData = ontology.relationships
      .filter((rel) => visibleNodeIds.has(rel.source) && visibleNodeIds.has(rel.target))
      .map((rel) => ({
        id: rel.id,
        source: rel.source,
        target: rel.target,
        label: rel.label,
        data: rel,
      }));

    // Detect if we added/removed nodes or links to know if we need a strong restart
    const currentNodesCount = simulation.nodes().length;
    const currentLinksCount = (simulation.force('link') as any).links().length;
    const structureChanged = currentNodesCount !== nodesData.length || currentLinksCount !== linksData.length;

    // --- Update Simulation ---
    simulation.nodes(nodesData);
    (simulation.force('link') as any).links(linksData);

    // --- Join Links ---
    const linkElements = linkGroup!.selectAll<SVGGElement, any>('.link-group')
      .data(linksData, (d: any) => d.id)
      .join(
        enter => {
          const g = enter.append('g')
            .attr('class', 'link-group')
            .style('cursor', 'pointer')
            .on('click', (event, d) => {
              event.stopPropagation();
              callbacksRef.current.onSelectRelationship(d.data);
            });

          g.append('line')
            .attr('stroke', '#4a5568')
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrowhead)');

          g.append('rect')
            .attr('fill', '#1a2332')
            .attr('stroke', '#2d3748')
            .attr('rx', 4)
            .attr('height', 20);

          g.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '0.35em')
            .attr('fill', '#a0aec0')
            .attr('font-size', '10px');

          return g;
        },
        update => update,
        exit => exit.remove()
      );

    // Update link texts
    linkElements.select('text').text((d: any) => d.label);
    linkElements.select('rect').attr('width', (d: any) => d.label.length * 6 + 10);

    // --- Join Nodes ---
    const nodeElements = nodeGroup!.selectAll<SVGGElement, any>('.node-group')
      .data(nodesData, (d: any) => d.id)
      .join(
        enter => {
          const g = enter.append('g')
            .attr('class', 'node-group')
            .style('cursor', 'pointer')
            .call(d3.drag<any, any>()
              .on('start', (event, d: any) => {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                d.fx = d.x;
                d.fy = d.y;
              })
              .on('drag', (event, d: any) => {
                d.fx = event.x;
                d.fy = event.y;
              })
              .on('end', (event, d: any) => {
                if (!event.active) simulation.alphaTarget(0);
                d.fx = null;
                d.fy = null;
                nodePositionsRef.current.set(d.id, { x: d.x, y: d.y, fx: d.fx, fy: d.fy });
              })
            )
            .on('click', (event, d: any) => {
              event.stopPropagation();
              callbacksRef.current.onSelectClass(d.data);
            })
            .on('dblclick', (event, d: any) => {
              event.stopPropagation();
              // Save positions
              const currentNodes = simulation.nodes();
              currentNodes.forEach((node: any) => {
                nodePositionsRef.current.set(node.id, { x: node.x, y: node.y, fx: node.fx, fy: node.fy });
              });

              setExpandedNodes((prev) => {
                const newSet = new Set(prev);
                if (newSet.has(d.id)) {
                  newSet.delete(d.id);
                } else {
                  newSet.add(d.id);
                }
                return newSet;
              });
            });

          g.append('circle')
            .attr('class', 'main-circle')
            .attr('stroke', '#00e5ff')
            .attr('stroke-width', 2)
            .attr('opacity', 0.9);

          g.append('circle')
            .attr('class', 'indicator-circle')
            .attr('r', 8)
            .attr('cx', (d: any) => d.radius - 5)
            .attr('cy', (d: any) => -d.radius + 5)
            .attr('fill', '#161b27')
            .attr('stroke', '#00e5ff')
            .attr('stroke-width', 1);

          g.append('text')
            .attr('class', 'indicator-text')
            .attr('x', (d: any) => d.radius - 5)
            .attr('y', (d: any) => -d.radius + 5)
            .attr('text-anchor', 'middle')
            .attr('dy', '0.35em')
            .attr('fill', '#00e5ff')
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .style('pointer-events', 'none');

          g.append('text')
            .attr('class', 'label-text')
            .attr('text-anchor', 'middle')
            .attr('dy', '0.35em')
            .attr('fill', 'white')
            .attr('font-size', '12px')
            .attr('font-weight', '500');

          return g;
        },
        update => update,
        exit => exit.remove()
      );

    // Update node attributes
    nodeElements.select('.main-circle')
      .attr('r', (d: any) => d.radius)
      .attr('fill', (d: any) => d.color);

    nodeElements.select('.indicator-circle')
      .attr('cx', (d: any) => d.radius - 5)
      .attr('cy', (d: any) => -d.radius + 5)
      .style('opacity', (d: any) => {
        const hasChildren = ontology.relationships.some((rel) => rel.source === d.id);
        return hasChildren ? 1 : 0;
      });

    nodeElements.select('.indicator-text')
      .attr('x', (d: any) => d.radius - 5)
      .attr('y', (d: any) => -d.radius + 5)
      .text((d: any) => callbacksRef.current.expandedNodes.has(d.id) ? '−' : '+')
      .style('opacity', (d: any) => {
        const hasChildren = ontology.relationships.some((rel) => rel.source === d.id);
        return hasChildren ? 1 : 0;
      });

    nodeElements.select('.label-text')
      .text((d: any) => d.label.length > 12 ? d.label.substring(0, 12) + '...' : d.label)
      .attr('y', (d: any) => d.radius + 15);

    // Update positions on tick
    simulation.on('tick', () => {
      linkElements.select('line')
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkElements.select('rect')
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2 - (d.label.length * 6 + 10) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2 - 10);

      linkElements.select('text')
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      nodeElements.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    if (structureChanged) {
      // Release fixed positions for layout adjustments
      setTimeout(() => {
        simulation.nodes().forEach((node: any) => {
          node.fx = null;
          node.fy = null;
        });
        simulation.alpha(0.1).restart();
      }, 300);
    } else {
      // Just restart lightly if properties updated without changing structure
      simulation.alpha(0.01).restart();
    }
  }, [ontology, expandedNodes]); // re-run update when data changes

  // Save positions when unmounting entire component
  useEffect(() => {
    const positionsRef = nodePositionsRef;
    return () => {
      if (d3Ref.current.simulation) {
        d3Ref.current.simulation.nodes().forEach((node: any) => {
          positionsRef.current.set(node.id, { x: node.x, y: node.y, fx: node.fx, fy: node.fy });
        });
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full" onClick={handleClick}>
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
}
