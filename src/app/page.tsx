'use client';

import { useState, useCallback, useEffect } from 'react';
import { GraphCanvas } from '@/components/GraphCanvas';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { Toolbar } from '@/components/Toolbar';
import { AddNodeDialog } from '@/components/AddNodeDialog';
import { SaveDialog } from '@/components/SaveDialog';
import { VersionManager } from '@/components/VersionManager';
import { useOntology } from '@/hooks/useOntology';
import { OntologyClass, OntologyRelationship } from '@/types/ontology';

export default function Home() {
  const { 
    ontology, 
    isLoading, 
    isDirty, 
    addClass, 
    addRelationship, 
    updateClass, 
    removeClass, 
    updateRelationship, 
    removeRelationship, 
    addPropertyToClass, 
    updateProperty, 
    removeProperty, 
    downloadOntology, 
    saveVersion, 
    loadVersion 
  } = useOntology();

  const [selectedItem, setSelectedItem] = useState<OntologyClass | OntologyRelationship | null>(null);
  const [showAddNode, setShowAddNode] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showVersionManager, setShowVersionManager] = useState(false);
  // Key to force graph remount when version changes
  const [graphKey, setGraphKey] = useState(0);

  // Keep selected item in sync with ontology updates
  useEffect(() => {
    if (!ontology || !selectedItem) return;
    
    if ('properties' in selectedItem) {
      const updated = ontology.classes.find((c) => c.id === selectedItem.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(selectedItem)) {
        setSelectedItem(updated);
      }
    } else {
      const updated = ontology.relationships.find((r) => r.id === selectedItem.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(selectedItem)) {
        setSelectedItem(updated);
      }
    }
  }, [ontology, selectedItem]);

  const handleSelectClass = useCallback((cls: OntologyClass) => {
    setSelectedItem(cls);
  }, []);

  const handleSelectRelationship = useCallback((rel: OntologyRelationship) => {
    setSelectedItem(rel);
  }, []);

  const handleDeselect = useCallback(() => {
    setSelectedItem(null);
  }, []);

  const handleAddNode = useCallback(() => {
    setShowAddNode(true);
  }, []);

  const handleSave = useCallback(() => {
    setShowSaveDialog(true);
  }, []);

  const handleDownload = useCallback(() => {
    downloadOntology();
  }, [downloadOntology]);

  const handleShowVersions = useCallback(() => {
    setShowVersionManager(true);
  }, []);

  const handleLoadVersion = useCallback((version: string) => {
    const loaded = loadVersion(version);
    if (loaded) {
      // Force graph remount by changing key
      setGraphKey((prev) => prev + 1);
      // Clear selection since the old selection may not exist in loaded version
      setSelectedItem(null);
    }
  }, [loadVersion]);

  if (isLoading || !ontology) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0f1117] text-white">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-4 border-[#00e5ff] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-400 text-lg">Loading ontology...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#0f1117] text-white overflow-hidden">
      <Toolbar
        currentVersion={ontology.version}
        ontologyLabel={ontology.label}
        isDirty={isDirty}
        onAddNode={handleAddNode}
        onSave={handleSave}
        onDownload={handleDownload}
        onShowVersions={handleShowVersions}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <div
          className="flex-1 relative"
          style={{
            marginRight: selectedItem ? '640px' : '0',
            transition: 'margin-right 250ms ease-in-out',
          }}
        >
          <GraphCanvas
            key={graphKey}
            ontology={ontology}
            onSelectClass={handleSelectClass}
            onSelectRelationship={handleSelectRelationship}
            onDeselect={handleDeselect}
          />
        </div>

        <PropertiesPanel
          selected={selectedItem}
          allClasses={ontology.classes}
          onUpdateClass={updateClass}
          onRemoveClass={removeClass}
          onAddProperty={addPropertyToClass}
          onUpdateProperty={updateProperty}
          onRemoveProperty={removeProperty}
          onUpdateRelationship={updateRelationship}
          onRemoveRelationship={removeRelationship}
        />
      </div>

      {showAddNode && (
        <AddNodeDialog
          allClasses={ontology.classes}
          onAddClass={addClass}
          onAddRelationship={addRelationship}
          onClose={() => setShowAddNode(false)}
        />
      )}

      {showSaveDialog && (
        <SaveDialog
          ontology={ontology}
          onSave={saveVersion}
          onClose={() => setShowSaveDialog(false)}
        />
      )}

      {showVersionManager && (
        <VersionManager
          currentVersion={ontology.version}
          onLoadVersion={handleLoadVersion}
          onClose={() => setShowVersionManager(false)}
        />
      )}
    </div>
  );
}
