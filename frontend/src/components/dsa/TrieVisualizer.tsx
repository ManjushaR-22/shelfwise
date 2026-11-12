/**
 * TrieVisualizer.tsx
 * Visualizes the Prefix Tree (Trie) character branches and search completions.
 */

import React, { useState } from 'react';
import { Sparkles, Search, ChevronRight } from 'lucide-react';

interface TrieVisualizerProps {
  trieData: {
    totalWords: number;
    tree: any;
  };
}

export const TrieVisualizer: React.FC<TrieVisualizerProps> = ({ trieData }) => {
  const [typedPrefix, setTypedPrefix] = useState('');

  const renderTrieBranch = (node: any, path: string = '') => {
    if (!node) return null;

    return (
      <div className="pl-4 border-l border-slate-800 text-xs my-1">
        <div className="flex items-center gap-2 py-1">
          <span className={`px-2 py-0.5 rounded font-mono font-bold text-xs ${node.isWord ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
            '{node.char}'
          </span>
          {node.isWord && (
            <span className="text-[11px] text-emerald-400 font-medium">
              ✓ Word: "{node.word}"
            </span>
          )}
          <span className="text-[10px] text-slate-500">({node.childrenCount} branches)</span>
        </div>

        {node.children && node.children.length > 0 && (
          <div className="space-y-0.5">
            {node.children.map((child: any, idx: number) => (
              <React.Fragment key={idx}>
                {renderTrieBranch(child, path + child.char)}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-400" />
            <span>Trie (Prefix Tree) Autocomplete Visualizer</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Indexes words by character edges, yielding O(m) prefix lookups independent of total catalog size.
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
          <span className="text-slate-400">Total Indexed Keys: </span>
          <span className="font-bold text-blue-400">{trieData.totalWords}</span>
        </div>
      </div>

      {/* Tree Visualization */}
      <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 max-h-80 overflow-y-auto">
        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">
          Root Trie Node Hierarchy (Prefix Paths)
        </p>
        {trieData.tree ? renderTrieBranch(trieData.tree) : <p className="text-slate-600 text-xs">Trie is empty.</p>}
      </div>
    </div>
  );
};
