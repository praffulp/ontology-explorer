/**
 * Ontology type definitions
 */

export interface OntologyProperty {
  id: string;
  label: string;
  range: string;
  required: boolean;
  description?: string;
}

export interface OntologyClass {
  id: string;
  label: string;
  description?: string;
  superClasses: string[];
  properties: OntologyProperty[];
  meta?: {
    color?: string;
    group?: string;
  };
}

export interface OntologyRelationship {
  id: string;
  label: string;
  source: string;
  target: string;
  cardinality: '1:1' | '1:N' | 'N:N';
}

export interface Ontology {
  id: string;
  label: string;
  description?: string;
  version: string;
  classes: OntologyClass[];
  relationships: OntologyRelationship[];
}

export interface VersionEntry {
  version: string;
  objectKey: string;
  commitMessage: string;
  author?: string;
  createdAt: string;
  isLatest: boolean;
}

export interface VersionManifest {
  versions: VersionEntry[];
  latestVersion: string;
}
