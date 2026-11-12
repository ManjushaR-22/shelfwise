/**
 * AVLTreeVisualizer.tsx
 * Visualizes the Self-Balancing AVL Binary Search Tree.
 */

import React, { useState } from 'react';
import { GitBranch, Search, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';

interface AVLTreeVisualizerProps {
  treeData: {
    size: number;
    height: number;
    tree: any;
  };
}

export const AVLTreeVisualizer: React.FC<AVLTreeVisualizerProps> = ({ treeData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    setSearchResult(null);
    try {
      const res = await api.searchAVL(searchTerm.trim());
      setSearchResult(res);
    } catch (e: any) {
      setSearchResult({ found: false, error: e.message });
    } finally {
      setIsSearching(false);
    }
  };

  // Recursive tree node renderer
  const renderNode = (node: any, depth: number = 0) => {
    if (!node) return null;

    const isMatch = searchResult?.found && searchResult.book?.title?.toLowerCase() === node.value?.title?.toLowerCase();

    return (
      <div className="flex flex-col items-center">
        {/* Node Bubble */}
        <div
          className={`px-3 py-2 rounded-xl border text-center transition-all ${
            isMatch
              ? 'bg-emerald-600 border-white ring-4 ring-emerald-400 scale-110 shadow-lg shadow-emerald-500/50'
              : 'bg-slate-900 border-slate-700 hover:border-indigo-400'
          }`}
        >
          <p className="text-xs font-bold text-white truncate max-w-[140px]">{node.value?.title || node.key}</p>
          <div className="flex items-center justify-center gap-2 mt-1 text-[10px] font-mono text-slate-400">
            <span>h: {node.height}</span>
            <span>•</span>
            <span className={Math.abs(node.balance) <= 1 ? 'text-emerald-400' : 'text-rose-400'}>
              bf: {node.balance}
            </span>
          </div>
        </div>

        {/* Child branches */}
        {(node.left || node.right) && (
          <div className="flex items-start gap-4 mt-3 pt-3 border-t border-slate-800">
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-mono text-slate-500 mb-1">L</span>
              {node.left ? renderNode(node.left, depth + 1) : <div className="text-[10px] text-slate-700 font-mono">null</div>}
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-mono text-slate-500 mb-1">R</span>
              {node.right ? renderNode(node.right, depth + 1) : <div className="text-[10px] text-slate-700 font-mono">null</div>}
            </div>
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
            <GitBranch className="w-5 h-5 text-indigo-400" />
            <span>AVL Balanced Binary Search Tree</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Indexed book catalog guaranteeing O(log n) height balance via tree rotations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Total Nodes: </span>
            <span className="font-bold text-indigo-400">{treeData.size}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Tree Height: </span>
            <span className="font-bold text-emerald-400">{treeData.height}</span>
          </div>
        </div>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search book title in AVL Tree (O(log n))..."
          className="flex-1 px-3.5 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 font-bold text-xs text-white rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Search className="w-3.5 h-3.5" />
          <span>AVL Search</span>
        </button>
      </form>

      {/* Search Output */}
      {searchResult && (
        <div className={`p-3.5 rounded-xl border text-xs ${searchResult.found ? 'bg-indigo-950/40 border-indigo-700 text-indigo-200' : 'bg-rose-950/40 border-rose-800 text-rose-300'}`}>
          {searchResult.found ? (
            <div className="flex items-center justify-between">
              <span>✓ Found "{searchResult.book?.title}" in {searchResult.durationMs}ms</span>
              <span className="font-mono text-[10px] bg-indigo-900 px-2 py-0.5 rounded">O(log n) Search</span>
            </div>
          ) : (
            <span>Title not found in AVL tree index.</span>
          )}
        </div>
      )}

      {/* Tree Visualization Chamber */}
      <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 overflow-x-auto min-h-[320px] flex justify-center items-start">
        {treeData.tree ? renderNode(treeData.tree) : <div className="text-slate-600 text-xs">Tree is empty.</div>}
      </div>
    </div>
  );
};
