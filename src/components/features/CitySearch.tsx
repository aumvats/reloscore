'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Fuse from 'fuse.js';
import type { City } from '@/types';
import citiesData from '@/data/cities.json';
import { cn } from '@/lib/utils';

const cities = citiesData as City[];
const fuse = new Fuse(cities, {
  keys: ['name', 'state'],
  threshold: 0.3,
  includeScore: true,
});

interface CitySearchProps {
  placeholder?: string;
  value: City | null;
  onChange: (city: City | null) => void;
  className?: string;
}

export function CitySearch({ placeholder = 'Search a city...', value, onChange, className }: CitySearchProps) {
  const [query, setQuery] = useState(value ? `${value.name}, ${value.state}` : '');
  const [results, setResults] = useState<City[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (value) {
      setQuery(`${value.name}, ${value.state}`);
    }
  }, [value]);

  const search = useCallback((q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const found = fuse.search(q, { limit: 8 }).map((r) => r.item);
    setResults(found);
    setHighlightIndex(-1);
  }, []);

  const handleSelect = useCallback((city: City) => {
    onChange(city);
    setQuery(`${city.name}, ${city.state}`);
    setIsOpen(false);
    setResults([]);
    // Save to recent searches
    try {
      const key = 'reloscore_recent';
      const recent = JSON.parse(localStorage.getItem(key) || '[]') as City[];
      const filtered = recent.filter(
        (c) => !(c.name === city.name && c.state === city.state)
      );
      filtered.unshift(city);
      localStorage.setItem(key, JSON.stringify(filtered.slice(0, 5)));
    } catch {
      // localStorage unavailable — ignore
    }
  }, [onChange]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && highlightIndex >= 0) {
      e.preventDefault();
      handleSelect(results[highlightIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <input
        ref={inputRef}
        type="text"
        value={query}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={isOpen && results.length > 0}
        aria-autocomplete="list"
        aria-controls="city-search-listbox"
        aria-activedescendant={highlightIndex >= 0 ? `city-option-${highlightIndex}` : undefined}
        onChange={(e) => {
          const v = e.target.value;
          setQuery(v);
          search(v);
          setIsOpen(true);
          if (v === '') onChange(null);
        }}
        onFocus={() => {
          if (results.length > 0 || query.length >= 2) {
            search(query);
            setIsOpen(true);
          }
        }}
        onBlur={() => {
          setTimeout(() => setIsOpen(false), 200);
        }}
        onKeyDown={handleKeyDown}
        className="w-full px-4 py-3 bg-surface border border-border rounded-lg text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-fast"
      />
      {isOpen && results.length > 0 && (
        <ul
          ref={listRef}
          id="city-search-listbox"
          role="listbox"
          className="absolute z-50 w-full mt-1.5 bg-surface border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto animate-fade-in"
          style={{ animationDuration: '150ms' }}
        >
          {results.map((city, i) => (
            <li
              key={`${city.name}-${city.state}`}
              id={`city-option-${i}`}
              role="option"
              aria-selected={i === highlightIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(city);
              }}
              className={cn(
                'px-4 py-2.5 cursor-pointer text-sm transition-colors duration-fast',
                i === 0 && 'rounded-t-lg',
                i === results.length - 1 && 'rounded-b-lg',
                i === highlightIndex
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-bg text-text-primary'
              )}
            >
              <span className="font-medium">{city.name}</span>
              <span className="text-text-secondary">, {city.state}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
