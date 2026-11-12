/**
 * HashTableVisualizer.tsx
 * Visualizes the Custom Hash Table with Separate Chaining for ISBN and Member lookups.
 */

import React, { useState } from 'react';
import { Database, Search, Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { api } from '../../services/api';

interface HashTableVisualizerProps {
  tableStats: {
    totalItems: number;
    capacity: number;
    loadFactor: number;
    populatedBuckets: number;
    totalCollisions: number;
    buckets: Array<{
      bucketIndex: number;
      chainLength: number;
      entries: Array<{ key: string; value: any }>;
    }>;
  };
}

export const HashTableVisualizer: React.FC<HashTableVisualizerProps> = ({ tableStats }) => {
  const [searchIsbn, setSearchIsbn] = useState('');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchIsbn.trim()) return;

    setIsSearching(true);
    setLookupResult(null);
    try {
      const res = await api.lookupISBN(searchIsbn.trim());
      setLookupResult(res);
    } catch (err: any) {
      setLookupResult({ error: err.message });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      {/* Header & Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-400" />
            <span>ISBN Hash Table (Separate Chaining Collision Handling)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Polynomial rolling hash with bucket chaining: hash(key) = (∑ key[i] * 31^i) % capacity
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Total Keys: </span>
            <span className="font-bold text-emerald-400">{tableStats.totalItems}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Buckets: </span>
            <span className="font-bold text-indigo-400">{tableStats.capacity}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Collisions: </span>
            <span className="font-bold text-amber-400">{tableStats.totalCollisions}</span>
          </div>
        </div>
      </div>

      {/* Interactive ISBN O(1) Lookup Tester */}
      <form onSubmit={handleLookup} className="flex gap-2 max-w-xl">
        <input
          type="text"
          value={searchIsbn}
          onChange={(e) => setSearchIsbn(e.target.value)}
          placeholder="Test O(1) lookup: enter ISBN (e.g. 978-0262033848)..."
          className="flex-1 px-3.5 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white font-mono placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 font-bold text-xs text-white rounded-xl shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Hash Lookup</span>
        </button>
      </form>

      {/* Search Result */}
      {lookupResult && (
        <div className={`p-4 rounded-xl border text-xs ${lookupResult.error ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-emerald-950/40 border-emerald-800 text-emerald-200'}`}>
          {lookupResult.error ? (
            <p>{lookupResult.error}</p>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-emerald-300">✓ O(1) Key Found in Hash Table:</span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-900/60 text-emerald-200">
                  {lookupResult.lookupComplexity}
                </span>
              </div>
              <p className="font-semibold text-white text-sm">{lookupResult.book?.title}</p>
              <p className="text-slate-400 mt-0.5">Author: {lookupResult.book?.author} • Shelf: {lookupResult.book?.shelf_location}</p>
            </div>
          )}
        </div>
      )}

      {/* Buckets Array with Collision Chains */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Bucket Array & Linked Collision Chains
        </p>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-2">
          {tableStats.buckets.map((b) => (
            <div
              key={b.bucketIndex}
              className={`p-2.5 rounded-xl border flex items-center gap-3 transition-colors ${
                b.chainLength > 1
                  ? 'bg-amber-950/20 border-amber-600/40'
                  : b.chainLength === 1
                  ? 'bg-slate-950/60 border-slate-800'
                  : 'bg-slate-950/30 border-slate-800/60 opacity-50'
              }`}
            >
              <span className="text-[11px] font-mono font-bold text-slate-400 w-20 shrink-0">
                Bucket [{b.bucketIndex}]
              </span>

              {b.chainLength === 0 ? (
                <span className="text-[10px] font-mono text-slate-600">[null pointer]</span>
              ) : (
                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {b.entries.map((entry, idx) => (
                    <React.Fragment key={idx}>
                      <div className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-[11px] shrink-0 font-mono flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">{entry.key}</span>
                        <span className="text-slate-500">→</span>
                        <span className="text-slate-300 truncate max-w-[150px]">{entry.value?.title}</span>
                      </div>
                      {idx < b.entries.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                    </React.Fragment>
                  ))}
                  {b.chainLength > 1 && (
                    <span className="text-[10px] font-bold text-amber-400 font-mono px-1.5 py-0.5 rounded bg-amber-500/20 shrink-0">
                      Collision! (chain length: {b.chainLength})
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
