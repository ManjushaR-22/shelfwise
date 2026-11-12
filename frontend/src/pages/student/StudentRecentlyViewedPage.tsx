/**
 * StudentRecentlyViewedPage.tsx
 * Student's recently viewed books session backed by a Doubly Linked List.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Book } from '../../types';

export const StudentRecentlyViewedPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [viewedData, setViewedData] = useState<{
    books: Book[];
    chain: any[];
    canGoBack: boolean;
    canGoForward: boolean;
    current: Book | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadViewed = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const res = await api.getRecentlyViewed(user.id);
      setViewedData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadViewed();
  }, [user]);

  const handleNavigate = async (direction: 'back' | 'forward') => {
    if (!user) return;
    try {
      const res = await api.navigateRecentlyViewed(user.id, direction);
      setViewedData((prev) => (prev ? { ...prev, ...res } : prev));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Compass className="w-6 h-6 text-blue-600" />
            <span>Recently Viewed Books (Doubly Linked List)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Navigational trail maintained using bidirectional prev and next pointers.
          </p>
        </div>

        {viewedData && (
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
            <button
              onClick={() => handleNavigate('back')}
              disabled={!viewedData.canGoBack}
              className="p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 rounded transition-colors"
              title="node.prev"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-bold text-slate-700">Browse Trail</span>
            <button
              onClick={() => handleNavigate('forward')}
              disabled={!viewedData.canGoForward}
              className="p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-30 rounded transition-colors"
              title="node.next"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-slate-400 text-xs">Loading reading trail...</div>
      ) : !viewedData || viewedData.books.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 space-y-2">
          <Compass className="w-10 h-10 mx-auto text-slate-300 stroke-1" />
          <p className="font-bold text-sm">No Recently Viewed Books</p>
          <p className="text-xs text-slate-400">Click on any book in the catalogue to build your reading trail.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Bidirectional Chain Visualizer */}
          <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 space-y-4">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block">
              Doubly Linked List Node Chain
            </span>

            <div className="flex items-center gap-3 overflow-x-auto py-2 scrollbar-thin">
              {viewedData.chain.map((node: any, idx: number) => (
                <React.Fragment key={idx}>
                  <div
                    onClick={() => navigate(`/book/${node.data?.id}`)}
                    className={`p-3.5 rounded-2xl border shrink-0 min-w-[170px] cursor-pointer transition-all ${
                      node.isCurrent
                        ? 'bg-blue-950 border-blue-400 shadow-md shadow-blue-500/20 ring-2 ring-blue-500'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mb-1">
                      <span>Node #{node.id}</span>
                      {node.isCurrent && (
                        <span className="font-bold text-blue-400 uppercase text-[9px]">CURRENT</span>
                      )}
                    </div>
                    <p className="font-bold text-xs text-white truncate">{node.data?.title}</p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{node.data?.author}</p>
                    <div className="mt-2 pt-2 border-t border-slate-800/80 text-[9px] font-mono text-slate-500 flex justify-between">
                      <span>prev: {node.hasPrev ? 'yes' : 'null'}</span>
                      <span>next: {node.hasNext ? 'yes' : 'null'}</span>
                    </div>
                  </div>

                  {node.hasNext && (
                    <div className="text-slate-500 font-mono text-xs shrink-0">⇄</div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {viewedData.books.map((b) => (
              <div
                key={b.id}
                onClick={() => navigate(`/book/${b.id}`)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md cursor-pointer transition-all flex items-start gap-3"
              >
                <img
                  src={b.cover_url || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80'}
                  alt={b.title}
                  className="w-14 h-20 object-cover rounded-lg shrink-0 shadow-xs"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate">{b.title}</h4>
                  <p className="text-[11px] text-slate-500 truncate">{b.author}</p>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 mt-2">
                    {b.shelf_location}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
