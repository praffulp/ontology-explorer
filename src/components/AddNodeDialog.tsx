'use client';

import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { OntologyClass, OntologyRelationship, OntologyProperty } from '@/types/ontology';

interface AddNodeDialogProps {
  allClasses: OntologyClass[];
  onAddClass: (cls: OntologyClass) => void;
  onAddRelationship: (rel: OntologyRelationship) => void;
  onClose: () => void;
}

let idCounter = Date.now();
function nextId(): string {
  return `gen_${++idCounter}`;
}

const GROUP_PALETTE = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#f97316', '#ec4899', '#6366f1', '#14b8a6',
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

interface PropertyDraft {
  id: string;
  label: string;
  range: string;
  required: boolean;
  description: string;
}

interface RelationshipDraft {
  id: string;
  label: string;
  targetId: string;
  cardinality: '1:1' | '1:N' | 'N:N';
  direction: 'outgoing' | 'incoming';
}

export function AddNodeDialog({ allClasses, onAddClass, onAddRelationship, onClose }: AddNodeDialogProps) {
  const [label, setLabel] = useState('');
  const [description, setDescription] = useState('');
  const [group, setGroup] = useState('');
  const [color, setColor] = useState('');
  const [properties, setProperties] = useState<PropertyDraft[]>([]);
  const [relationships, setRelationships] = useState<RelationshipDraft[]>([]);

  const isValid = label.trim().length > 0;

  const addProperty = () => {
    setProperties((prev) => [
      ...prev,
      { id: nextId(), label: '', range: 'xsd:string', required: false, description: '' },
    ]);
  };

  const updateProperty = (id: string, field: keyof PropertyDraft, value: string | boolean) => {
    setProperties((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const removeProperty = (id: string) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
  };

  const addRelationship = () => {
    setRelationships((prev) => [
      ...prev,
      { id: nextId(), label: '', targetId: '', cardinality: '1:N', direction: 'outgoing' },
    ]);
  };

  const updateRelationship = (id: string, field: keyof RelationshipDraft, value: string) => {
    setRelationships((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeRelationship = (id: string) => {
    setRelationships((prev) => prev.filter((r) => r.id !== id));
  };

  const handleCreate = () => {
    if (!isValid) return;

    const classId = label.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
    const resolvedColor = color || GROUP_PALETTE[hashString(group || label) % GROUP_PALETTE.length];

    const newClass: OntologyClass = {
      id: classId,
      label: label.trim(),
      description: description.trim() || undefined,
      superClasses: [],
      properties: properties
        .filter((p) => p.label.trim().length > 0)
        .map((p) => ({
          id: p.label.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, ''),
          label: p.label.trim(),
          range: p.range,
          required: p.required,
          description: p.description.trim() || undefined,
        })),
      meta: {
        color: resolvedColor,
        group: group.trim() || undefined,
      },
    };

    onAddClass(newClass);

    for (const rel of relationships) {
      if (!rel.label.trim() || !rel.targetId) continue;

      const sourceId = rel.direction === 'outgoing' ? classId : rel.targetId;
      const targetId = rel.direction === 'outgoing' ? rel.targetId : classId;

      const newRel: OntologyRelationship = {
        id: `${sourceId}-${rel.label.trim().replace(/\s+/g, '_')}-${targetId}`,
        label: rel.label.trim(),
        source: sourceId,
        target: targetId,
        cardinality: rel.cardinality,
      };

      onAddRelationship(newRel);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-[#2d3748] bg-[#161b27] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2d3748] px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-100">Add New Class</h2>
          <button onClick={onClose} className="rounded p-1 text-gray-400 hover:bg-gray-700 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 px-6 py-5">
          {/* Label */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">
              Label <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Patient Monitor"
              className="w-full rounded border border-[#2d3748] bg-[#1a2235] px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-300">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description..."
              rows={2}
              className="w-full resize-none rounded border border-[#2d3748] bg-[#1a2235] px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Group & Color */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="mb-1.5 block text-sm font-medium text-gray-300">Group</label>
              <input
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="e.g. Clinical, Hardware"
                className="w-full rounded border border-[#2d3748] bg-[#1a2235] px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="w-32">
              <label className="mb-1.5 block text-sm font-medium text-gray-300">Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color || '#3b82f6'}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9 w-9 cursor-pointer rounded border border-[#2d3748] bg-transparent"
                />
                {!color && <span className="text-xs text-gray-500">Auto</span>}
              </div>
            </div>
          </div>

          {/* Properties */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-300">Properties</label>
              <button
                onClick={addProperty}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-400 hover:bg-blue-900/30"
              >
                <Plus size={14} />
                Add Property
              </button>
            </div>

            {properties.length === 0 ? (
              <p className="text-xs text-gray-500 italic">No properties yet.</p>
            ) : (
              <div className="space-y-2">
                {properties.map((prop) => (
                  <div key={prop.id} className="flex items-start gap-2 rounded border border-[#2d3748] bg-[#1a2235] p-3">
                    <div className="grid flex-1 grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={prop.label}
                        onChange={(e) => updateProperty(prop.id, 'label', e.target.value)}
                        placeholder="Label"
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      />
                      <input
                        type="text"
                        value={prop.range}
                        onChange={(e) => updateProperty(prop.id, 'range', e.target.value)}
                        placeholder="Range"
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      />
                      <input
                        type="text"
                        value={prop.description}
                        onChange={(e) => updateProperty(prop.id, 'description', e.target.value)}
                        placeholder="Description"
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      />
                      <label className="flex items-center gap-1.5 text-xs text-gray-400">
                        <input
                          type="checkbox"
                          checked={prop.required}
                          onChange={(e) => updateProperty(prop.id, 'required', e.target.checked)}
                          className="accent-blue-500"
                        />
                        Required
                      </label>
                    </div>
                    <button
                      onClick={() => removeProperty(prop.id)}
                      className="mt-0.5 rounded p-1 text-gray-500 hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Relationships */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-300">Relationships</label>
              <button
                onClick={addRelationship}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-400 hover:bg-blue-900/30"
              >
                <Plus size={14} />
                Add Relationship
              </button>
            </div>

            {relationships.length === 0 ? (
              <p className="text-xs text-gray-500 italic">No relationships yet.</p>
            ) : (
              <div className="space-y-2">
                {relationships.map((rel) => (
                  <div key={rel.id} className="flex items-start gap-2 rounded border border-[#2d3748] bg-[#1a2235] p-3">
                    <div className="grid flex-1 grid-cols-4 gap-2">
                      <select
                        value={rel.direction}
                        onChange={(e) => updateRelationship(rel.id, 'direction', e.target.value)}
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      >
                        <option value="outgoing">→ Outgoing</option>
                        <option value="incoming">← Incoming</option>
                      </select>
                      <input
                        type="text"
                        value={rel.label}
                        onChange={(e) => updateRelationship(rel.id, 'label', e.target.value)}
                        placeholder="Label"
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      />
                      <select
                        value={rel.targetId}
                        onChange={(e) => updateRelationship(rel.id, 'targetId', e.target.value)}
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      >
                        <option value="">Select target...</option>
                        {allClasses.map((cls) => (
                          <option key={cls.id} value={cls.id}>{cls.label}</option>
                        ))}
                      </select>
                      <select
                        value={rel.cardinality}
                        onChange={(e) => updateRelationship(rel.id, 'cardinality', e.target.value)}
                        className="rounded border border-[#3a4558] bg-[#0f1117] px-2 py-1 text-xs text-gray-100"
                      >
                        <option value="1:1">1:1</option>
                        <option value="1:N">1:N</option>
                        <option value="N:N">N:N</option>
                      </select>
                    </div>
                    <button
                      onClick={() => removeRelationship(rel.id)}
                      className="mt-0.5 rounded p-1 text-gray-500 hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-[#2d3748] px-6 py-4">
          <button
            onClick={onClose}
            className="rounded px-4 py-2 text-sm font-medium text-gray-400 hover:bg-gray-700 hover:text-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!isValid}
            className="inline-flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Plus size={16} />
            Create Class
          </button>
        </div>
      </div>
    </div>
  );
}
