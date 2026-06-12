'use client';

import { useState, useEffect } from 'react';
import { X, History, Upload, Check } from 'lucide-react';

interface VersionEntry {
  version: string;
  commitMessage: string;
  author?: string;
  createdAt: string;
}

interface VersionManagerProps {
  currentVersion: string;
  onLoadVersion: (version: string) => void;
  onClose: () => void;
}

export function VersionManager({ currentVersion, onLoadVersion, onClose }: VersionManagerProps) {
  const [versions, setVersions] = useState<VersionEntry[]>([]);
  const [loadedVersion, setLoadedVersion] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ontology-versions');
      if (saved) {
        try {
          setVersions(JSON.parse(saved));
        } catch {
          setVersions([]);
        }
      }
    }
  }, []);

  const handleLoad = (version: string) => {
    onLoadVersion(version);
    setLoadedVersion(version);
    setTimeout(() => {
      setLoadedVersion(null);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="relative w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-lg border border-[#2d3748] bg-[#161b27] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2d3748] px-6 py-4">
          <div className="flex items-center gap-2">
            <History size={18} className="text-cyan-400" />
            <h2 className="text-lg font-semibold text-gray-100">Version History</h2>
          </div>
          <button onClick={onClose} className="rounded p-1 text-gray-400 hover:bg-gray-700 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          {versions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <History size={48} className="mx-auto mb-4 text-gray-600" />
              <p className="text-lg font-medium">No versions saved yet</p>
              <p className="text-sm mt-2">Save your first version using the "Save Version" button.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {versions.slice().reverse().map((version) => (
                <div
                  key={version.version}
                  className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                    version.version === currentVersion
                      ? 'border-cyan-500/50 bg-cyan-500/10'
                      : 'border-[#2d3748] hover:border-gray-600'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm font-semibold text-cyan-400">
                        v{version.version}
                      </span>
                      {version.version === currentVersion && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
                          Current
                        </span>
                      )}
                      {loadedVersion === version.version && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-300 flex items-center gap-1">
                          <Check size={12} /> Loaded
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-300 truncate">{version.commitMessage}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                      {version.author && <span>{version.author}</span>}
                      <span>{new Date(version.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  {version.version !== currentVersion && (
                    <button
                      onClick={() => handleLoad(version.version)}
                      className="ml-3 px-3 py-1.5 text-sm font-medium text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded transition-colors flex items-center gap-1 shrink-0"
                    >
                      <Upload size={14} />
                      Load
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
