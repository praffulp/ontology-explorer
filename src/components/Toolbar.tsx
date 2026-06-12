'use client';

import { Network, PlusCircle, Upload, Download, History } from 'lucide-react';

interface ToolbarProps {
  currentVersion: string;
  ontologyLabel: string;
  isDirty: boolean;
  onAddNode: () => void;
  onSave: () => void;
  onDownload: () => void;
  onShowVersions: () => void;
}

export function Toolbar({ currentVersion, ontologyLabel, isDirty, onAddNode, onSave, onDownload, onShowVersions }: ToolbarProps) {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '56px',
        padding: '0 16px',
        backgroundColor: '#161b27',
        borderBottom: '1px solid #2d3748',
        flexShrink: 0,
      }}
    >
      {/* Left: logo + name + version badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Network size={22} style={{ color: '#22d3ee', flexShrink: 0 }} />
        <span style={{ fontSize: '16px', fontWeight: 600, color: '#f3f4f6', whiteSpace: 'nowrap' }}>
          Ontology Explorer
        </span>
        <span
          suppressHydrationWarning
          style={{
            marginLeft: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '2px 8px',
            borderRadius: '9999px',
            fontSize: '12px',
            fontFamily: 'monospace',
            fontWeight: 500,
            backgroundColor: '#064e3b',
            color: '#6ee7b7',
            cursor: 'default',
          }}
          title={`Loaded: ${ontologyLabel}`}
        >
          <span style={{ position: 'relative' }} suppressHydrationWarning>
            v{currentVersion}
            {isDirty && (
              <span style={{
                position: 'absolute',
                right: '-10px',
                top: '-4px',
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#fbbf24',
              }} />
            )}
          </span>
        </span>
      </div>

      {/* Right: actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          onClick={onShowVersions}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            fontSize: '14px',
            color: '#d1d5db',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'white';
            e.currentTarget.style.backgroundColor = 'rgba(55, 65, 81, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#d1d5db';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          title="Version History"
        >
          <History size={16} />
          <span>Versions</span>
        </button>

        <button
          onClick={onAddNode}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 16px',
            fontSize: '14px',
            fontWeight: 700,
            color: 'white',
            backgroundColor: '#06b6d4',
            border: '2px solid #0891b2',
            borderRadius: '6px',
            cursor: 'pointer',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.6)',
          }}
          title="Add Class"
        >
          <PlusCircle size={16} />
          <span>Add Class</span>
        </button>
        
        <button
          onClick={onSave}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 16px',
            fontSize: '14px',
            fontWeight: 600,
            color: 'white',
            backgroundColor: '#06b6d4',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
          title="Save Version"
        >
          <Upload size={16} />
          <span>Save Version</span>
          {isDirty && (
            <span style={{
              position: 'absolute',
              right: '-8px',
              top: '-6px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: '#fbbf24',
            }} />
          )}
        </button>
        
        <button
          onClick={onDownload}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            fontSize: '14px',
            color: '#d1d5db',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'white';
            e.currentTarget.style.backgroundColor = 'rgba(55, 65, 81, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#d1d5db';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          title="Download JSON"
        >
          <Download size={16} />
          <span>Download JSON</span>
        </button>
      </div>
    </header>
  );
}
