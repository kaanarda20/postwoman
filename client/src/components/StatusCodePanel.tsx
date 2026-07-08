import { useState } from 'react';
import { STATUS_CODES } from '../lib/statusCodes';

export function StatusCodePanel() {
  const [level, setLevel] = useState<'junior' | 'senior'>('junior');
  const [filter, setFilter] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'Tümü' },
    { id: 'success', label: '2xx ✅' },
    { id: 'redirect', label: '3xx ↪️' },
    { id: 'client', label: '4xx ⚠️' },
    { id: 'server', label: '5xx 💥' },
  ];

  const filtered = STATUS_CODES.filter((s) => filter === 'all' || s.category === filter);

  const categoryColor = {
    success: 'border-emerald-500/30 bg-emerald-500/5',
    redirect: 'border-blue-500/30 bg-blue-500/5',
    client: 'border-amber-500/30 bg-amber-500/5',
    server: 'border-red-500/30 bg-red-500/5',
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">HTTP status kodları — API cevaplarının özeti</p>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setLevel('junior')}
            className={`px-2 py-0.5 text-[10px] rounded cursor-pointer ${
              level === 'junior' ? 'bg-emerald-500/20 text-emerald-400' : 'text-muted'
            }`}
          >
            Junior
          </button>
          <button
            type="button"
            onClick={() => setLevel('senior')}
            className={`px-2 py-0.5 text-[10px] rounded cursor-pointer ${
              level === 'senior' ? 'bg-blue-500/20 text-blue-400' : 'text-muted'
            }`}
          >
            Senior
          </button>
        </div>
      </div>

      <div className="flex gap-1 flex-wrap">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            className={`px-2 py-0.5 text-[10px] rounded cursor-pointer ${
              filter === c.id ? 'bg-orange-500/20 text-orange-400' : 'text-muted'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-2 max-h-[320px] overflow-auto">
        {filtered.map((s) => (
          <div
            key={s.code}
            className={`border rounded-lg p-3 ${categoryColor[s.category]}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{s.emoji}</span>
              <span className="font-mono font-bold text-primary">{s.code}</span>
              <span className="text-sm text-primary">{s.name}</span>
            </div>
            <p className="text-xs text-muted leading-relaxed">
              {level === 'junior' ? s.junior : s.senior}
            </p>
            <div className="flex gap-4 mt-2 text-[10px] text-muted">
              <span>
                <strong className="text-primary">Ne zaman:</strong> {s.when}
              </span>
            </div>
            <p className="text-[10px] text-orange-400 mt-1">→ {s.action}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
