/**
 * GraphVisualizer.tsx
 * Visualizes the Weighted Book Correlation Graph and BFS Recommendation Traversal.
 */

import React, { useState } from 'react';
import { Share2, Compass, ArrowRight, Zap } from 'lucide-react';
import { api } from '../../services/api';

interface GraphVisualizerProps {
  graphData: {
    nodes: Array<{ id: number; label: string; data: any }>;
    links: Array<{ source: number; target: number; weight: number; type: string }>;
  };
}

export const GraphVisualizer: React.FC<GraphVisualizerProps> = ({ graphData }) => {
  const [selectedNodeId, setSelectedNodeId] = useState<number>(graphData.nodes[0]?.id || 1);
  const [bfsResults, setBfsResults] = useState<any[]>([]);
  const [isTraversing, setIsTraversing] = useState(false);

  const handleRunBFS = async (bookId: number) => {
    setSelectedNodeId(bookId);
    setIsTraversing(true);
    try {
      const res = await api.getRecommendations(bookId);
      setBfsResults(res.recommendations);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTraversing(false);
    }
  };

  const selectedNode = graphData.nodes.find((n) => n.id === selectedNodeId);
  const connectedEdges = graphData.links.filter(
    (l) => l.source === selectedNodeId || l.target === selectedNodeId
  );

  return (
    <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Share2 className="w-5 h-5 text-emerald-400" />
            <span>Weighted Graph & BFS Recommendation Engine</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Nodes represent books; weighted edges model shared categories, authors, and co-borrowing clusters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Vertices: </span>
            <span className="font-bold text-emerald-400">{graphData.nodes.length}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono">
            <span className="text-slate-400">Edges: </span>
            <span className="font-bold text-indigo-400">{graphData.links.length}</span>
          </div>
        </div>
      </div>

      {/* Select Start Node for BFS */}
      <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">
          Select Source Book Vertex to Execute BFS Traversal
        </label>
        <div className="flex flex-wrap gap-2">
          {graphData.nodes.slice(0, 8).map((node) => (
            <button
              key={node.id}
              onClick={() => handleRunBFS(node.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                selectedNodeId === node.id
                  ? 'bg-emerald-600 text-white border-emerald-400 shadow-md shadow-emerald-600/30 font-bold'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              #{node.id} {node.label}
            </button>
          ))}
        </div>
      </div>

      {/* Traversal Results */}
      {selectedNode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Connected Edges */}
          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800">
            <p className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-2">
              Direct Adjacent Edges from Vertex #{selectedNodeId}
            </p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {connectedEdges.map((edge, idx) => {
                const otherId = edge.source === selectedNodeId ? edge.target : edge.source;
                const otherNode = graphData.nodes.find((n) => n.id === otherId);
                return (
                  <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs flex items-center justify-between">
                    <span className="text-slate-300 truncate max-w-[200px]">{otherNode?.label || `Book #${otherId}`}</span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-400">
                      weight: {edge.weight} ({edge.type})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* BFS Output */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/60">
            <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>BFS Ranked Recommendations</span>
            </p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {bfsResults.length > 0 ? (
                bfsResults.map((rec, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-emerald-900/40 text-xs flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white truncate max-w-[200px]">{rec.book?.title}</p>
                      <p className="text-[10px] text-slate-400">{rec.reason}</p>
                    </div>
                    <span className="font-mono text-emerald-400 font-bold text-xs">
                      {rec.score} pts
                    </span>
                  </div>
                ))
              ) : (
                <button
                  onClick={() => handleRunBFS(selectedNodeId)}
                  className="w-full py-6 text-center text-xs text-emerald-400 hover:underline"
                >
                  Click to run BFS Traversal on this node
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
