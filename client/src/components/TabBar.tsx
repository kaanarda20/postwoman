import { X, Plus } from 'lucide-react';
import type { RequestTabState } from '../types';
import { METHOD_COLORS } from '../utils';

interface TabBarProps {
  tabs: RequestTabState[];
  activeTabId: string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNew: () => void;
}

export function TabBar({ tabs, activeTabId, onSelect, onClose, onNew }: TabBarProps) {
  return (
    <div className="flex items-center border-b border-border bg-surface shrink-0 overflow-x-auto">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`group flex items-center gap-1.5 px-3 py-2 border-r border-border cursor-pointer shrink-0 max-w-[200px] ${
            tab.id === activeTabId
              ? 'bg-app text-primary'
              : 'bg-surface text-muted hover:text-primary hover:bg-surface-hover'
          }`}
          onClick={() => onSelect(tab.id)}
        >
          <span className={`px-1 py-0.5 rounded text-[9px] font-bold ${METHOD_COLORS[tab.request.method]}`}>
            {tab.request.method}
          </span>
          <span className="text-xs truncate">{tab.request.name || 'Untitled'}</span>
          {tabs.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose(tab.id);
              }}
              className="p-0.5 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        onClick={onNew}
        className="p-2 text-muted hover:text-primary transition-colors cursor-pointer shrink-0"
        title="New tab (Cmd+T)"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
