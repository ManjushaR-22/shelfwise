/**
 * AutocompleteSearch.tsx
 * Real-time book search bar with suggested matches.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Search, Book, X, CornerDownLeft } from 'lucide-react';
import { api } from '../../services/api';

interface AutocompleteSearchProps {
  onSelect: (query: string) => void;
  placeholder?: string;
}

export const AutocompleteSearch: React.FC<AutocompleteSearchProps> = ({
  onSelect,
  placeholder = 'Search by title, author, or ISBN...',
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Array<{ word: string; payload: any }>>([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await api.searchAutocomplete(query);
        setSuggestions(results);
        setIsOpen(results.length > 0);
      } catch (e) {
        console.error('Search error', e);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectWord = (word: string) => {
    setQuery(word);
    setIsOpen(false);
    onSelect(word);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setIsOpen(false);
      onSelect(query);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            onSelect(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all placeholder:text-slate-400"
        />

        {query && (
          <button
            onClick={() => {
              setQuery('');
              onSelect('');
              setIsOpen(false);
            }}
            className="absolute right-3 p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95">
          <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span>Suggested Matches</span>
            <span className="text-[10px] text-slate-400">Press Enter to search</span>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
            {suggestions.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectWord(item.word)}
                className="w-full px-3.5 py-2.5 text-left flex items-center justify-between hover:bg-blue-50/70 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Book className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                      {item.word}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.payload?.title || item.payload?.author} • ISBN: {item.payload?.isbn}
                    </p>
                  </div>
                </div>
                <CornerDownLeft className="w-3 h-3 text-slate-400 group-hover:text-blue-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
