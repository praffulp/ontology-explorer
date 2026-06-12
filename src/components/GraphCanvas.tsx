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
  const nodePositionsRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  const handleClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === svgRef.current) {
      onDeselect();
    }
  }, [onDeselect]);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    // Create zoom behavior
    const g = svg.append('g');
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });
    svg.call(zoom);

    // Prevent double-click zoom
    svg.on('dblclick.zoom', null);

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

    const nodes = ontology.classes
      .filter((cls) => visibleNodeIds.has(cls.id))
      .map((cls) => {
        const pos = nodePositionsRef.current.get(cls.id);
        return {
          id: cls.id,
          label: cls.label,
          color: cls.meta?.color || '#3b82f6',
          radius: 30,
          data: cls,
          x: pos?.x,
          y: pos?.y,
        };
      });

    const links = ontology.relationships
      .filter((rel) => visibleNodeIds.has(rel.source) && visibleNodeIds.has(rel.target))
      .map((rel) => ({
        id: rel.id,
        source: rel.source,
        target: rel.target,
        label: rel.label,
        data: rel,
      }));

    // Create force simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links as any).id((d: any) => d.id).distance(150))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    // If nodes have initial positions, use them
    nodes.forEach((node: any) => {
      if (node.x !== undefined && node.y !== undefined) {
        node.fx = node.x;
        node.fy = node.y;
      }
    });

    // Release fixed positions after initial stabilization
    setTimeout(() => {
      nodes.forEach((node: any) => {
        node.fx = null;
        node.fy = null;
      });
      simulation.alpha(0.1).restart();
    }, 300);

    // Draw links
    const linkGroup = g.append('g').attr('class', 'links');
    const linkElements = linkGroup.selectAll('g')
      .data(links)
      .enter()
      .append('g')
      .attr('class', 'link-group')
      .style('cursor', 'pointer')
      .on('click', (event, d: any) => {
        event.stopPropagation();
        onSelectRelationship(d.data);
      });

    linkElements.append('line')
      .attr('stroke', '#4a5568')
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    linkElements.append('rect')
      .attr('fill', '#1a2332')
      .attr('stroke', '#2d3748')
      .attr('rx', 4)
      .attr('height', 20);

    linkElements.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#a0aec0')
      .attr('font-size', '10px')
      .text((d: any) => d.label);

    // Draw nodes
    const nodeGroup = g.append('g').attr('class', 'nodes');
    const nodeElements = nodeGroup.selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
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
          // Save position
          nodePositionsRef.current.set(d.id, { x: d.x, y: d.y });
        })
      )
      .on('click', (event, d: any) => {
        event.stopPropagation();
        onSelectClass(d.data);
      })
      .on('dblclick', (event, d: any) => {
        event.stopPropagation();
        // Save current positions before toggling
        nodes.forEach((node: any) => {
          nodePositionsRef.current.set(node.id, { x: node.x, y: node.y });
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

    nodeElements.append('circle')
      .attr('r', (d: any) => d.radius)
      .attr('fill', (d: any) => d.color)
      .attr('stroke', '#00e5ff')
      .attr('stroke-width', 2)
      .attr('opacity', 0.9);

    // Add expand/collapse indicator
    nodeElements.append('circle')
      .attr('r', 8)
      .attr('cx', (d: any) => d.radius - 5)
      .attr('cy', (d: any) => -d.radius + 5)
      .attr('fill', '#161b27')
      .attr('stroke', '#00e5ff')
      .attr('stroke-width', 1)
      .style('opacity', (d: any) => {
        const hasChildren = ontology.relationships.some((rel) => rel.source === d.id);
        return hasChildren ? 1 : 0;
      });

    nodeElements.append('text')
      .attr('x', (d: any) => d.radius - 5)
      .attr('y', (d: any) => -d.radius + 5)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#00e5ff')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .style('pointer-events', 'none')
      .text((d: any) => expandedNodes.has(d.id) ? '−' : '+');

    nodeElements.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', 'white')
      .attr('font-size', '12px')
      .attr('font-weight', '500')
      .text((d: any) => d.label.length > 12 ? d.label.substring(0, 12) + '...' : d.label)
      .attr('y', (d: any) => d.radius + 15);

    // Update positions on tick
    simulation.on('tick', () => {
      linkElements.selectAll('line')
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkElements.selectAll('rect')
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2 - 40)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2 - 10)
        .attr('width', (d: any) => d.label.length * 6 + 10);

      linkElements.selectAll('text')
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      nodeElements.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Add arrowhead marker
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

    return () => {
      // Save positions before unmounting
      nodes.forEach((node: any) => {
        nodePositionsRef.current.set(node.id, { x: node.x, y: node.y });
      });
      simulation.stop();
    };
  }, [ontology, expandedNodes, onSelectClass, onSelectRelationship]);

  return (
    <div ref={containerRef} className="w-full h-full" onClick={handleClick}>
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  );
}
