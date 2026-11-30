import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';

interface AutoCompleteOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface AutoCompleteProps {
  label?: string;
  value: string;
  displayValue: string;
  onChange: (value: string, displayValue: string) => void;
  onSearch: (query: string) => Promise<AutoCompleteOption[]>;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

export function AutoComplete({
  label,
  value,
  displayValue,
  onChange,
  onSearch,
  placeholder = 'Digite para buscar...',
  required,
  error,
}: AutoCompleteProps) {
  const [query, setQuery] = useState(displayValue);
  const [options, setOptions] = useState<AutoCompleteOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(!!value);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (selected) {
      setQuery(displayValue);
    }
  }, [displayValue, selected]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInput = (text: string) => {
    setQuery(text);
    setSelected(false);
    onChange('', '');

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (text.length < 2) {
      setOptions([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await onSearch(text);
        setOptions(results);
        setIsOpen(results.length > 0);
      } catch {
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleSelect = (option: AutoCompleteOption) => {
    setQuery(option.label);
    setSelected(true);
    setIsOpen(false);
    onChange(option.value, option.label);
  };

  const handleFocus = () => {
    if (!selected && query.length >= 2 && options.length > 0) {
      setIsOpen(true);
    }
  };

  return (
    <div ref={containerRef} className="form-group relative">
      {label && <label className="form-label">{label} {required && '*'}</label>}
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={handleFocus}
        placeholder={placeholder}
        className={cn('form-input', error && 'border-danger')}
      />
      <input type="hidden" value={value} />

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {loading ? (
            <div className="px-4 py-3 text-sm text-muted">Buscando...</div>
          ) : (
            options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className="w-full text-left px-4 py-2 hover:bg-blue-50 text-sm transition-colors"
                onClick={() => handleSelect(opt)}
              >
                <div className="font-medium">{opt.label}</div>
                {opt.sublabel && <div className="text-xs text-muted">{opt.sublabel}</div>}
              </button>
            ))
          )}
          {!loading && options.length === 0 && (
            <div className="px-4 py-3 text-sm text-muted">Nenhum resultado encontrado</div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
