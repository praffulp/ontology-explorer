'use client';

import { useState } from 'react';
import { Info, GitBranch, Table, Plus, Trash2, Pencil, Check, X } from 'lucide-react';
import { OntologyClass, OntologyRelationship, OntologyProperty } from '@/types/ontology';

interface PropertiesPanelProps {
  selected: OntologyClass | OntologyRelationship | null;
  allClasses: OntologyClass[];
  onUpdateClass: (classId: string, updates: Partial<OntologyClass>) => void;
  onRemoveClass: (classId: string) => void;
  onAddProperty: (classId: string, property: OntologyProperty) => void;
  onUpdateProperty: (classId: string, propertyId: string, updates: Partial<OntologyProperty>) => void;
  onRemoveProperty: (classId: string, propertyId: string) => void;
  onUpdateRelationship: (relId: string, updates: Partial<OntologyRelationship>) => void;
  onRemoveRelationship: (relId: string) => void;
}

export function PropertiesPanel({
  selected,
  allClasses,
  onUpdateClass,
  onRemoveClass,
  onAddProperty,
  onUpdateProperty,
  onRemoveProperty,
  onUpdateRelationship,
  onRemoveRelationship,
}: PropertiesPanelProps) {
  if (!selected) {
    return null;
  }

  const isClass = 'properties' in selected;

  return (
    <div className="hidden md:flex flex-col fixed right-0 top-0 h-full w-[640px] overflow-y-auto border-l border-[#2d3748] bg-[#161b27]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 h-12 border-b border-[#2d3748] shrink-0">
        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Properties</span>
        <button
          onClick={() => isClass ? onRemoveClass(selected.id) : onRemoveRelationship(selected.id)}
          className="p-1.5 rounded text-gray-500 hover:text-red-400 hover:bg-red-900/20 transition-colors"
          title={isClass ? 'Delete class' : 'Delete relationship'}
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="px-6 py-5 space-y-6">
        {isClass ? (
          <ClassPanel
            cls={selected as OntologyClass}
            allClasses={allClasses}
            onUpdate={onUpdateClass}
            onAddProperty={onAddProperty}
            onUpdateProperty={onUpdateProperty}
            onRemoveProperty={onRemoveProperty}
          />
        ) : (
          <RelationshipPanel
            rel={selected as OntologyRelationship}
            allClasses={allClasses}
            onUpdate={onUpdateRelationship}
          />
        )}
      </div>
    </div>
  );
}

function ClassPanel({
  cls,
  allClasses,
  onUpdate,
  onAddProperty,
  onUpdateProperty,
  onRemoveProperty,
}: {
  cls: OntologyClass;
  allClasses: OntologyClass[];
  onUpdate: (classId: string, updates: Partial<OntologyClass>) => void;
  onAddProperty: (classId: string, property: OntologyProperty) => void;
  onUpdateProperty: (classId: string, propertyId: string, updates: Partial<OntologyProperty>) => void;
  onRemoveProperty: (classId: string, propertyId: string) => void;
}) {
  const [editingLabel, setEditingLabel] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [newProp, setNewProp] = useState(false);

  return (
    <div className="space-y-6">
      {/* Identity */}
      <section>
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          <Info size={14} />
          Identity
        </div>
        
        <div className="space-y-3">
          <div>
            <div className="text-xs text-gray-500 font-mono mb-1">{cls.id}</div>
            {editingLabel ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  defaultValue={cls.label}
                  onBlur={(e) => {
                    onUpdate(cls.id, { label: e.target.value });
                    setEditingLabel(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onUpdate(cls.id, { label: e.currentTarget.value });
                      setEditingLabel(false);
                    }
                  }}
                  className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
                  autoFocus
                />
                <button onClick={() => setEditingLabel(false)} className="p-1 text-gray-500 hover:text-gray-300">
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-100">{cls.label}</h3>
                <button onClick={() => setEditingLabel(true)} className="p-1 text-gray-600 hover:text-gray-300">
                  <Pencil size={14} />
                </button>
              </div>
            )}
          </div>

          {editingDesc ? (
            <div className="flex items-start gap-2">
              <textarea
                defaultValue={cls.description || ''}
                onBlur={(e) => {
                  onUpdate(cls.id, { description: e.target.value || undefined });
                  setEditingDesc(false);
                }}
                rows={2}
                className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100 focus:outline-none focus:border-indigo-500 resize-none"
                autoFocus
              />
              <button onClick={() => setEditingDesc(false)} className="p-1 text-gray-500 hover:text-gray-300">
                <Check size={14} />
              </button>
            </div>
          ) : (
            <div className="flex items-start justify-between">
              <p className="text-sm text-gray-400 leading-relaxed">{cls.description || 'No description'}</p>
              <button onClick={() => setEditingDesc(true)} className="p-1 text-gray-600 hover:text-gray-300 ml-2">
                <Pencil size={14} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Inheritance */}
      <section>
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 border-b border-[#2d3748] pb-2">
          <GitBranch size={14} />
          Inheritance
        </div>
        
        {cls.superClasses.length === 0 ? (
          <p className="text-sm text-gray-500 italic">No superclasses</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {cls.superClasses.map((superId) => {
              const superClass = allClasses.find((c) => c.id === superId);
              return (
                <span
                  key={superId}
                  className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full cursor-pointer transition-colors hover:opacity-80 select-none"
                  style={{
                    backgroundColor: superClass?.meta?.color ? `${superClass.meta.color}33` : '#3b82f633',
                    color: superClass?.meta?.color || '#3b82f6',
                    border: `1px solid ${superClass?.meta?.color || '#3b82f6'}44`,
                  }}
                >
                  {superClass?.label || superId}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {/* Properties */}
      <section>
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 border-b border-[#2d3748] pb-2">
          <Table size={14} />
          Properties ({cls.properties.length})
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#2d3748]">
                <th className="py-2 pr-3 text-xs font-medium text-gray-500">Name</th>
                <th className="py-2 px-3 text-xs font-medium text-gray-500">Range</th>
                <th className="py-2 px-3 text-xs font-medium text-gray-500">Req</th>
                <th className="py-2 pl-3 text-xs font-medium text-gray-500">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2d3748]/50">
              {cls.properties.map((prop) => (
                <PropertyRow
                  key={prop.id}
                  prop={prop}
                  onUpdate={(updates) => onUpdateProperty(cls.id, prop.id, updates)}
                  onDelete={() => onRemoveProperty(cls.id, prop.id)}
                />
              ))}
              {newProp && (
                <NewPropertyRow
                  onSave={(prop) => {
                    onAddProperty(cls.id, prop);
                    setNewProp(false);
                  }}
                  onCancel={() => setNewProp(false)}
                />
              )}
            </tbody>
          </table>
        </div>

        {!newProp && (
          <button
            onClick={() => setNewProp(true)}
            className="mt-3 w-full py-2 text-xs text-gray-500 hover:text-gray-300 border border-dashed border-[#2d3748] rounded hover:border-gray-600 transition-colors flex items-center justify-center gap-1"
          >
            <Plus size={14} />
            Add Property
          </button>
        )}
      </section>
    </div>
  );
}

function PropertyRow({
  prop,
  onUpdate,
  onDelete,
}: {
  prop: OntologyProperty;
  onUpdate: (updates: Partial<OntologyProperty>) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <tr className="border-b border-[#2d3748]/30 bg-indigo-500/5">
        <td className="py-2 pr-3" colSpan={4}>
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                defaultValue={prop.label}
                onBlur={(e) => onUpdate({ label: e.target.value })}
                className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100"
              />
              <input
                type="text"
                defaultValue={prop.range}
                onBlur={(e) => onUpdate({ range: e.target.value })}
                className="w-28 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100 font-mono"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1 text-xs text-gray-400">
                <input
                  type="checkbox"
                  defaultChecked={prop.required}
                  onChange={(e) => onUpdate({ required: e.target.checked })}
                  className="rounded border-gray-600"
                />
                Required
              </label>
              <input
                type="text"
                defaultValue={prop.description || ''}
                onBlur={(e) => onUpdate({ description: e.target.value || undefined })}
                placeholder="Description"
                className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100"
              />
            </div>
            <div className="flex justify-end gap-1">
              <button onClick={() => setEditing(false)} className="px-2 py-1 text-xs rounded bg-indigo-500/20 text-indigo-300">
                <Check size={12} /> Save
              </button>
              <button onClick={() => setEditing(false)} className="px-2 py-1 text-xs rounded text-gray-400 hover:text-gray-300">
                <X size={12} /> Cancel
              </button>
            </div>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b border-[#2d3748]/30 hover:bg-white/[0.02] group">
      <td className="py-2 pr-3">
        <div className="text-sm font-medium text-gray-200">{prop.label}</div>
        <div className="text-[10px] font-mono text-gray-500">{prop.id}</div>
      </td>
      <td className="py-2 px-3">
        <span className="font-mono text-blue-400 text-[11px]">{prop.range}</span>
      </td>
      <td className="py-2 px-3 text-center">
        {prop.required ? (
          <span className="text-green-400">✓</span>
        ) : (
          <span className="text-gray-600">—</span>
        )}
      </td>
      <td className="py-2 pl-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-gray-400 text-[11px]">{prop.description || '—'}</span>
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button onClick={() => setEditing(true)} className="p-1 text-gray-600 hover:text-gray-300">
              <Pencil size={12} />
            </button>
            <button onClick={onDelete} className="p-1 text-gray-600 hover:text-red-400">
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </td>
    </tr>
  );
}

function NewPropertyRow({
  onSave,
  onCancel,
}: {
  onSave: (prop: OntologyProperty) => void;
  onCancel: () => void;
}) {
  const [label, setLabel] = useState('');
  const [range, setRange] = useState('xsd:string');
  const [required, setRequired] = useState(false);
  const [description, setDescription] = useState('');

  const handleSave = () => {
    if (!label.trim()) return;
    onSave({
      id: label.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, ''),
      label: label.trim(),
      range,
      required,
      description: description.trim() || undefined,
    });
  };

  return (
    <tr className="border-b border-[#2d3748]/30 bg-indigo-500/5">
      <td className="py-2 pr-3" colSpan={4}>
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Label"
              className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100"
            />
            <input
              type="text"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              placeholder="Range"
              className="w-28 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100 font-mono"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-xs text-gray-400">
              <input
                type="checkbox"
                checked={required}
                onChange={(e) => setRequired(e.target.checked)}
                className="rounded border-gray-600"
              />
              Required
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-xs text-gray-100"
            />
          </div>
          <div className="flex justify-end gap-1">
            <button onClick={handleSave} className="px-2 py-1 text-xs rounded bg-indigo-500/20 text-indigo-300">
              <Check size={12} /> Save
            </button>
            <button onClick={onCancel} className="px-2 py-1 text-xs rounded text-gray-400 hover:text-gray-300">
              <X size={12} /> Cancel
            </button>
          </div>
        </div>
      </td>
    </tr>
  );
}

function RelationshipPanel({
  rel,
  allClasses,
  onUpdate,
}: {
  rel: OntologyRelationship;
  allClasses: OntologyClass[];
  onUpdate: (relId: string, updates: Partial<OntologyRelationship>) => void;
}) {
  const [editingLabel, setEditingLabel] = useState(false);

  const sourceClass = allClasses.find((c) => c.id === rel.source);
  const targetClass = allClasses.find((c) => c.id === rel.target);

  return (
    <div className="space-y-6">
      <section>
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          <Info size={14} />
          Relationship
        </div>

        <div className="space-y-3">
          <div className="text-xs text-gray-500 font-mono">{rel.id}</div>
          
          {editingLabel ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                defaultValue={rel.label}
                onBlur={(e) => {
                  onUpdate(rel.id, { label: e.target.value });
                  setEditingLabel(false);
                }}
                className="flex-1 bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-sm text-gray-100"
                autoFocus
              />
              <button onClick={() => setEditingLabel(false)} className="p-1 text-gray-500 hover:text-gray-300">
                <Check size={14} />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-100">{rel.label}</h3>
              <button onClick={() => setEditingLabel(true)} className="p-1 text-gray-600 hover:text-gray-300">
                <Pencil size={14} />
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 text-sm">
            <span className="px-2 py-1 rounded bg-[#1a2235] text-gray-300">{sourceClass?.label || rel.source}</span>
            <span className="text-gray-500">→</span>
            <span className="px-2 py-1 rounded bg-[#1a2235] text-gray-300">{targetClass?.label || rel.target}</span>
          </div>

          <div>
            <label className="text-xs text-gray-500 block mb-1">Cardinality</label>
            <select
              value={rel.cardinality}
              onChange={(e) => onUpdate(rel.id, { cardinality: e.target.value as '1:1' | '1:N' | 'N:N' })}
              className="bg-[#1a2234] border border-[#2d3748] rounded px-2 py-1 text-sm text-gray-100"
            >
              <option value="1:1">1:1</option>
              <option value="1:N">1:N</option>
              <option value="N:N">N:N</option>
            </select>
          </div>
        </div>
      </section>
    </div>
  );
}
