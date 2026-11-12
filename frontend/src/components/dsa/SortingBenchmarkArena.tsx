/**
 * SortingBenchmarkArena.tsx
 * Side-by-side algorithmic benchmark comparing Bubble Sort, Insertion Sort,
 * Merge Sort, and Quick Sort on random, reversed, and nearly-sorted arrays.
 */

import React, { useState } from 'react';
import { Play, BarChart2, Zap, Clock, ArrowUpDown } from 'lucide-react';
import { api } from '../../services/api';

export const SortingBenchmarkArena: React.FC = () => {
  const [sampleSize, setSampleSize] = useState<number>(500);
  const [distribution, setDistribution] = useState<'random' | 'reversed' | 'nearly_sorted'>('random');
  const [benchmarkResults, setBenchmarkResults] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runBenchmark = async () => {
    setIsRunning(true);
    try {
      const res = await api.runSortingBenchmark(sampleSize, distribution);
      setBenchmarkResults(res.results);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-amber-400" />
            <span>Sorting Algorithm Benchmark Arena</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Empirical runtime performance, comparisons, and swap count comparison.
          </p>
        </div>

        <button
          onClick={runBenchmark}
          disabled={isRunning}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 font-bold text-xs text-slate-950 shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition-all"
        >
          <Play className={`w-3.5 h-3.5 fill-current ${isRunning ? 'animate-spin' : ''}`} />
          <span>{isRunning ? 'Running Benchmarks...' : 'Run Comparative Arena'}</span>
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
        <div>
          <label className="block font-semibold text-slate-400 mb-1.5">Array Sample Size (n)</label>
          <div className="flex gap-2">
            {[100, 500, 1000, 1500].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSampleSize(size)}
                className={`flex-1 py-1.5 rounded-lg font-mono font-bold border transition-colors ${
                  sampleSize === size
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-400 mb-1.5">Initial Data Ordering</label>
          <div className="flex gap-2">
            {[
              { id: 'random', label: 'Random (Avg)' },
              { id: 'reversed', label: 'Reversed (Worst)' },
              { id: 'nearly_sorted', label: 'Nearly Sorted (Best)' },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDistribution(d.id as any)}
                className={`flex-1 py-1.5 px-2 rounded-lg font-medium border text-[11px] transition-colors ${
                  distribution === d.id
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                    : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Cards */}
      {benchmarkResults.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in">
          {benchmarkResults.map((r, idx) => {
            const isFastest = benchmarkResults.every((other) => other.durationMs >= r.durationMs);
            return (
              <div
                key={idx}
                className={`p-4 rounded-xl border flex flex-col justify-between ${
                  isFastest
                    ? 'bg-emerald-950/40 border-emerald-500 shadow-lg shadow-emerald-500/20'
                    : 'bg-slate-950/40 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold">
                      {r.timeComplexity}
                    </span>
                    {isFastest && (
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 font-mono">
                        <Zap className="w-3 h-3" /> FASTEST
                      </span>
                    )}
                  </div>
                  <h4 className="font-extrabold text-sm text-white mt-1">{r.name}</h4>
                </div>

                <div className="my-4 space-y-2 font-mono text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Duration:</span>
                    <span className="font-bold text-white">{r.durationMs} ms</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Comparisons:</span>
                    <span className="text-slate-200">{r.comparisons.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Element Swaps:</span>
                    <span className="text-slate-200">{r.swaps.toLocaleString()}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-500">
                  {r.name === 'Quick Sort' || r.name === 'Merge Sort'
                    ? 'Divide-and-conquer efficiency'
                    : 'Quadratic step growth'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
