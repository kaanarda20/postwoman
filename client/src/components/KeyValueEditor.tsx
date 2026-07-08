import { Plus, Trash2 } from 'lucide-react';
import type { KeyValue } from '../types';

interface KeyValueEditorProps {
  items: KeyValue[];
  onChange: (items: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export function KeyValueEditor({
  items,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
}: KeyValueEditorProps) {
  const update = (id: string, field: keyof KeyValue, value: string | boolean) => {
    onChange(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const add = () => {
    onChange([...items, { id: crypto.randomUUID(), key: '', value: '', enabled: true }]);
  };

  const remove = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="grid grid-cols-[28px_1fr_1fr_32px] gap-2 px-1 text-xs text-muted font-medium">
        <span />
        <span>{keyPlaceholder}</span>
        <span>{valuePlaceholder}</span>
        <span />
      </div>

      {items.map((item) => (
        <div key={item.id} className="grid grid-cols-[28px_1fr_1fr_32px] gap-2 items-center">
          <input
            type="checkbox"
            checked={item.enabled}
            onChange={(e) => update(item.id, 'enabled', e.target.checked)}
            className="w-4 h-4 accent-orange-500 cursor-pointer justify-self-center"
          />
          <input
            type="text"
            value={item.key}
            onChange={(e) => update(item.id, 'key', e.target.value)}
            placeholder={keyPlaceholder}
            className="input-field !py-1.5 !text-sm"
          />
          <input
            type="text"
            value={item.value}
            onChange={(e) => update(item.id, 'value', e.target.value)}
            placeholder={valuePlaceholder}
            className="input-field !py-1.5 !text-sm"
          />
          <button
            type="button"
            onClick={() => remove(item.id)}
            className="p-1.5 text-muted hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="flex items-center gap-1.5 text-xs text-muted hover:text-orange-400 transition-colors mt-2 px-1 cursor-pointer"
      >
        <Plus size={14} />
        Add row
      </button>
    </div>
  );
}
