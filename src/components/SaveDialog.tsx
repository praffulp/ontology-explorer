'use client';

import { useState } from 'react';
import { X, Upload, Download, Check } from 'lucide-react';
import { Ontology } from '@/types/ontology';

interface SaveDialogProps {
  ontology: Ontology;
  onSave: (bumpType: 'patch' | 'minor' | 'major', commitMessage: string, author?: string) => void;
  onClose: () => void;
}

export function SaveDialog({ ontology, onSave, onClose }: SaveDialogProps) {
  const [bumpType, setBumpType] = useState<'patch' | 'minor' | 'major'>('patch');
  const [commitMessage, setCommitMessage] = useState('');
  const [author, setAuthor] = useState('');
  const [saved, setSaved] = useState(false);

  const currentVersion = ontology.version;
  const parts = currentVersion.split('.').map(Number);
  let nextVersion = currentVersion;

  if (bumpType === 'major') {
    nextVersion = `${parts[0] + 1}.0.0`;
  } else if (bumpType === 'minor') {
    nextVersion = `${parts[0]}.${parts[1] + 1}.0`;
  } else {
    nextVersion = `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  }

  const handleSave = () => {
    if (!commitMessage.trim()) return;

    onSave(bumpType, commitMessage.trim(), author.trim() || undefined);
    setSaved(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleDownload = () => {
    const dataStr = JSON.stringify(ontology, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `${ontology.id}-v${ontology.version}.json`);
    linkElement.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="relative w-full max-w-md rounded-lg border border-[#2d3748] bg-[#161b27] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2d3748] px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-100">Save New Version</h2>
          <button onClick={onClose} className="rounded p-1 text-gray-400 hover:bg-gray-700 hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 px-6 py-5">
          {saved ? (
            <div className="text-center py-8">
              <Check size={48} className="mx-auto text-green-400 mb-4" />
              <p className="text-lg font-semibold text-gray-100">Version Saved!</p>
              <p className="text-sm text-gray-400 mt-2">v{nextVersion}</p>
            </div>
          ) : (
            <>
              {/* Bump Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">Bump Type</label>
                <div className="space-y-2">
                  {[
                    { value: 'patch', label: 'Patch', helper: 'Bug fixes, typo corrections' },
                    { value: 'minor', label: 'Minor', helper: 'New classes or relationships' },
                    { value: 'major', label: 'Major', helper: 'Breaking changes' },
                  ].map((type) => (
                    <label
                      key={type.value}
                      className={`flex cursor-pointer items-start gap-3 rounded border p-3 transition-colors ${
                        bumpType === type.value ? 'border-blue-500 bg-blue-900/20' : 'border-[#2d3748] hover:border-gray-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="bump"
                        value={type.value}
                        checked={bumpType === type.value}
                        onChange={() => setBumpType(type.value as 'patch' | 'minor' | 'major')}
                        className="mt-0.5 accent-blue-500"
                      />
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-200">{type.label}</span>
                        <span className="mt-0.5 text-xs text-gray-400">{type.helper}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Next Version */}
              <div className="rounded border border-[#2d3748] bg-[#1a2235] px-4 py-2.5 text-sm text-gray-400">
                This will create version <span className="font-mono font-semibold text-blue-400">v{nextVersion}</span>
              </div>

              {/* Commit Message */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-300">
                  Commit Message <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="Describe what changed..."
                  rows={3}
                  className="w-full resize-none rounded border border-[#2d3748] bg-[#1a2235] px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Author */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-300">Author</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your name (optional)"
                  className="w-full rounded border border-[#2d3748] bg-[#1a2235] px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!saved && (
          <div className="flex items-center justify-end gap-3 border-t border-[#2d3748] px-6 py-4">
            <button
              onClick={onClose}
              className="rounded px-4 py-2 text-sm font-medium text-gray-400 hover:bg-gray-700 hover:text-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded border border-[#2d3748] px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700"
            >
              <Download size={16} />
              Download JSON
            </button>
            <button
              onClick={handleSave}
              disabled={!commitMessage.trim()}
              className="inline-flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Upload size={16} />
              Save Version
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
