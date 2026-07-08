import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY } from '../lib/glossary';

export function GlossaryPanel() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(GLOSSARY[0].id);
  const [category, setCategory] = useState<string>('all');

  const filtered = useMemo(() => {
    return GLOSSARY.filter((t) => {
      const matchCat = category === 'all' || t.category === category;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        t.term.toLowerCase().includes(q) ||
        t.explanation.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [search, category]);

  const term = GLOSSARY.find((t) => t.id === selected) || filtered[0];

  const categories = [
    { id: 'all', label: 'Tümü' },
    { id: 'http', label: 'HTTP' },
    { id: 'api', label: 'API' },
    { id: 'auth', label: 'Auth' },
    { id: 'data', label: 'Veri' },
    { id: 'network', label: 'Ağ' },
  ];

  return (
    <div className="flex gap-4 h-[380px]">
      <div className="w-48 shrink-0 flex flex-col gap-2">
        <div className="relative">
          <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Terim ara..."
            className="input-field !pl-7 !py-1 !text-xs w-full"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-1.5 py-0.5 text-[10px] rounded cursor-pointer ${
                category === c.id ? 'bg-orange-500/20 text-orange-400' : 'text-muted'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-auto border border-border rounded-lg">
          {filtered.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelected(t.id)}
              className={`w-full text-left px-2 py-1.5 text-xs border-b border-border/50 last:border-0 cursor-pointer ${
                term?.id === t.id ? 'bg-orange-500/10 text-orange-400' : 'text-muted hover:text-primary'
              }`}
            >
              {t.term}
            </button>
          ))}
        </div>
      </div>

      {term && (
        <div className="flex-1 overflow-auto space-y-3">
          <div>
            <h3 className="text-lg font-bold text-primary">{term.term}</h3>
            <p className="text-xs text-muted">{term.short}</p>
          </div>
          <Block title="Açıklama">{term.explanation}</Block>
          <Block title="Örnek">
            <code className="text-xs font-mono bg-input border border-border rounded px-2 py-1 block">
              {term.example}
            </code>
          </Block>
          {term.related.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <span className="text-xs text-muted">İlgili:</span>
              {term.related.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    const found = GLOSSARY.find((g) => g.id === r);
                    if (found) setSelected(found.id);
                  }}
                  className="text-[10px] px-1.5 py-0.5 bg-surface-hover rounded text-orange-400 cursor-pointer hover:bg-orange-500/20"
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">{title}</p>
      <p className="text-sm text-muted leading-relaxed">{children}</p>
    </div>
  );
}
