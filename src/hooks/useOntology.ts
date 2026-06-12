'use client';

import { useState, useCallback, useEffect } from 'react';
import { Ontology, OntologyClass, OntologyRelationship, OntologyProperty } from '@/types/ontology';
import { sampleOntology } from '@/lib/data';

const STORAGE_KEY_CURRENT = 'ontology-current';
const STORAGE_KEY_VERSIONS = 'ontology-versions';

export function useOntology() {
  // Start with null to avoid hydration mismatch
  const [ontology, setOntology] = useState<Ontology | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDirty, setIsDirty] = useState(false);

  // Load from localStorage on mount (client-side only)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const saved = localStorage.getItem(STORAGE_KEY_CURRENT);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setOntology(parsed);
      } catch {
        setOntology(sampleOntology);
      }
    } else {
      setOntology(sampleOntology);
    }
    setIsLoading(false);
  }, []);

  const saveToStorage = useCallback((ont: Ontology) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(ont));
    }
    setIsDirty(true);
  }, []);

  const addClass = useCallback((newClass: OntologyClass) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, classes: [...prev.classes, newClass] };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const addRelationship = useCallback((newRel: OntologyRelationship) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, relationships: [...prev.relationships, newRel] };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const updateClass = useCallback((classId: string, updates: Partial<OntologyClass>) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        classes: prev.classes.map((c) => (c.id === classId ? { ...c, ...updates } : c)),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const removeClass = useCallback((classId: string) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        classes: prev.classes.filter((c) => c.id !== classId),
        relationships: prev.relationships.filter((r) => r.source !== classId && r.target !== classId),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const updateRelationship = useCallback((relId: string, updates: Partial<OntologyRelationship>) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        relationships: prev.relationships.map((r) => (r.id === relId ? { ...r, ...updates } : r)),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const removeRelationship = useCallback((relId: string) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        relationships: prev.relationships.filter((r) => r.id !== relId),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const addPropertyToClass = useCallback((classId: string, property: OntologyProperty) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        classes: prev.classes.map((c) =>
          c.id === classId ? { ...c, properties: [...c.properties, property] } : c
        ),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const updateProperty = useCallback((classId: string, propertyId: string, updates: Partial<OntologyProperty>) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        classes: prev.classes.map((c) =>
          c.id === classId
            ? { ...c, properties: c.properties.map((p) => (p.id === propertyId ? { ...p, ...updates } : p)) }
            : c
        ),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const removeProperty = useCallback((classId: string, propertyId: string) => {
    setOntology((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        classes: prev.classes.map((c) =>
          c.id === classId
            ? { ...c, properties: c.properties.filter((p) => p.id !== propertyId) }
            : c
        ),
      };
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  const downloadOntology = useCallback(() => {
    if (!ontology) return;
    const dataStr = JSON.stringify(ontology, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `${ontology.id}-v${ontology.version}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }, [ontology]);

  const saveVersion = useCallback((bumpType: 'patch' | 'minor' | 'major', commitMessage: string, author?: string) => {
    if (!ontology) return;
    
    const parts = ontology.version.split('.').map(Number);
    let nextVersion = ontology.version;
    
    if (bumpType === 'major') {
      nextVersion = `${parts[0] + 1}.0.0`;
    } else if (bumpType === 'minor') {
      nextVersion = `${parts[0]}.${parts[1] + 1}.0`;
    } else {
      nextVersion = `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
    }
    
    const updatedOntology = { ...ontology, version: nextVersion };
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(updatedOntology));
      
      // Save to versions history with full ontology snapshot
      const versions = JSON.parse(localStorage.getItem(STORAGE_KEY_VERSIONS) || '[]');
      versions.push({
        version: nextVersion,
        commitMessage: commitMessage.trim(),
        author: author?.trim() || undefined,
        createdAt: new Date().toISOString(),
        ontology: updatedOntology,
      });
      localStorage.setItem(STORAGE_KEY_VERSIONS, JSON.stringify(versions));
    }
    
    setOntology(updatedOntology);
    setIsDirty(false);
  }, [ontology]);

  const loadVersion = useCallback((version: string) => {
    if (typeof window === 'undefined') return null;
    
    const versions = JSON.parse(localStorage.getItem(STORAGE_KEY_VERSIONS) || '[]');
    const versionEntry = versions.find((v: any) => v.version === version);
    
    if (versionEntry && versionEntry.ontology) {
      setOntology(versionEntry.ontology);
      localStorage.setItem(STORAGE_KEY_CURRENT, JSON.stringify(versionEntry.ontology));
      setIsDirty(false);
      return versionEntry.ontology;
    }
    return null;
  }, []);

  const getVersions = useCallback(() => {
    if (typeof window === 'undefined') return [];
    return JSON.parse(localStorage.getItem(STORAGE_KEY_VERSIONS) || '[]');
  }, []);

  return {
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
    loadVersion,
    getVersions,
  };
}
