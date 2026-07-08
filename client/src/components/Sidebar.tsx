import { useState, useMemo } from 'react';
import {
  FolderOpen,
  History,
  Plus,
  Trash2,
  ChevronRight,
  ChevronDown,
  Save,
  Search,
  Download,
  Sun,
  Moon,
  FolderPlus,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import type { ApiRequest, Collection, CollectionFolder, HistoryEntry, Theme } from '../types';
import { METHOD_COLORS } from '../utils';

interface SidebarProps {
  collections: Collection[];
  history: HistoryEntry[];
  activeRequestId: string | null;
  theme: Theme;
  searchOpen: boolean;
  onSearchClose: () => void;
  onNewRequest: () => void;
  onSelectRequest: (request: ApiRequest) => void;
  onDeleteFromCollection: (collectionId: string, requestId: string, folderId?: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  onCreateCollection: (name: string) => void;
  onCreateFolder: (collectionId: string, name: string) => void;
  onSaveToCollection: (collectionId: string, request: ApiRequest, folderId?: string) => void;
  onSelectHistory: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
  onImportExport: () => void;
  onErrorGuide: () => void;
  onLearningHub: () => void;
  onToggleTheme: () => void;
  beginnerMode: boolean;
  onToggleBeginnerMode: () => void;
  badgeCount?: number;
  currentRequest: ApiRequest;
}

export function Sidebar({
  collections,
  history,
  activeRequestId,
  theme,
  searchOpen,
  onSearchClose,
  onNewRequest,
  onSelectRequest,
  onDeleteFromCollection,
  onDeleteCollection,
  onCreateCollection,
  onCreateFolder,
  onSaveToCollection,
  onSelectHistory,
  onClearHistory,
  onImportExport,
  onErrorGuide,
  onLearningHub,
  onToggleTheme,
  beginnerMode,
  onToggleBeginnerMode,
  badgeCount = 0,
  currentRequest,
}: SidebarProps) {
  const [tab, setTab] = useState<'collections' | 'history'>('collections');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [search, setSearch] = useState('');
  const [newFolderColId, setNewFolderColId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredHistory = useMemo(() => {
    if (!search.trim()) return history;
    const q = search.toLowerCase();
    return history.filter(
      (h) =>
        h.request.url.toLowerCase().includes(q) ||
        h.request.name.toLowerCase().includes(q) ||
        h.request.method.toLowerCase().includes(q),
    );
  }, [history, search]);

  const filterRequest = (req: ApiRequest) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      req.name.toLowerCase().includes(q) ||
      req.url.toLowerCase().includes(q) ||
      req.method.toLowerCase().includes(q)
    );
  };

  const renderRequest = (
    req: ApiRequest,
    collectionId: string,
    folderId?: string,
    indent = 7,
  ) => {
    if (!filterRequest(req)) return null;
    return (
      <button
        key={req.id}
        type="button"
        onClick={() => onSelectRequest(req)}
        className={`w-full flex items-center gap-2 pr-2 py-1.5 text-xs transition-colors cursor-pointer group/item ${
          activeRequestId === req.id
            ? 'bg-surface-hover text-primary'
            : 'text-muted hover:text-primary hover:bg-surface-hover/50'
        }`}
        style={{ paddingLeft: `${indent * 4}px` }}
      >
        <span className={`px-1 py-0.5 rounded text-[10px] font-bold shrink-0 ${METHOD_COLORS[req.method]}`}>
          {req.method}
        </span>
        <span className="truncate flex-1 text-left">{req.name}</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDeleteFromCollection(collectionId, req.id, folderId);
          }}
          className="p-0.5 text-muted hover:text-red-400 opacity-0 group-hover/item:opacity-100 transition-all cursor-pointer"
        >
          <Trash2 size={10} />
        </button>
      </button>
    );
  };

  const renderFolder = (folder: CollectionFolder, collectionId: string) => {
    const folderKey = `${collectionId}-${folder.id}`;

    if (search.trim() && !folder.requests.some(filterRequest)) return null;

    return (
      <div key={folder.id}>
        <button
          type="button"
          onClick={() => toggle(folderKey)}
          className="w-full flex items-center gap-1 pl-5 pr-2 py-1.5 text-xs text-muted hover:text-primary cursor-pointer"
        >
          {expanded.has(folderKey) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          <span className="truncate">{folder.name}</span>
          <span className="text-muted/60 ml-auto">{folder.requests.length}</span>
        </button>
        {expanded.has(folderKey) &&
          folder.requests.map((req) => renderRequest(req, collectionId, folder.id, 9))}
      </div>
    );
  };

  return (
    <aside className="w-64 border-r border-border flex flex-col bg-surface shrink-0">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-sm text-white">
              P
            </div>
            <span className="font-bold text-lg tracking-tight text-primary">Postwoman</span>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-1.5 text-muted hover:text-orange-400 transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        {(searchOpen || search) && (
          <div className="relative mb-3">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && (setSearch(''), onSearchClose())}
              placeholder="Search requests..."
              className="input-field !pl-8 !py-1.5 !text-xs"
              autoFocus={searchOpen}
            />
          </div>
        )}

        <button
          type="button"
          onClick={onLearningHub}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer mb-2 relative"
        >
          <GraduationCap size={16} />
          Öğrenme Merkezi
          {badgeCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {badgeCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onNewRequest}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-surface-hover hover:opacity-80 text-sm font-medium rounded-lg transition-colors cursor-pointer text-primary mb-2"
        >
          <Plus size={16} />
          New Request
        </button>

        <div className="flex gap-1 mb-2">
          <button
            type="button"
            onClick={onErrorGuide}
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 border border-border hover:border-orange-500/30 text-[10px] font-medium rounded-lg transition-colors cursor-pointer text-muted hover:text-orange-400"
          >
            <BookOpen size={12} />
            Hata Rehberi
          </button>
          <button
            type="button"
            onClick={onToggleBeginnerMode}
            className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 border text-[10px] font-medium rounded-lg transition-colors cursor-pointer ${
              beginnerMode
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-border text-muted hover:text-primary'
            }`}
          >
            <GraduationCap size={12} />
            {beginnerMode ? 'Beginner ON' : 'Beginner'}
          </button>
        </div>
      </div>

      <div className="flex border-b border-border">
        <button
          type="button"
          onClick={() => setTab('collections')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
            tab === 'collections'
              ? 'text-orange-400 border-b-2 border-orange-400'
              : 'text-muted hover:text-primary'
          }`}
        >
          <FolderOpen size={14} />
          Collections
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
            tab === 'history'
              ? 'text-orange-400 border-b-2 border-orange-400'
              : 'text-muted hover:text-primary'
          }`}
        >
          <History size={14} />
          History
        </button>
      </div>

      <div className="flex-1 overflow-auto p-2">
        {tab === 'collections' ? (
          <div>
            <div className="flex items-center justify-between px-2 py-1 mb-1">
              <span className="text-xs text-muted uppercase tracking-wider">Saved</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={onImportExport}
                  className="p-1 text-muted hover:text-orange-400 transition-colors cursor-pointer"
                  title="Import / Export"
                >
                  <Download size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveMenu(!showSaveMenu)}
                  className="p-1 text-muted hover:text-orange-400 transition-colors cursor-pointer"
                  title="Save current request"
                >
                  <Save size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewCollection(true)}
                  className="p-1 text-muted hover:text-orange-400 transition-colors cursor-pointer"
                  title="New collection"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {showSaveMenu && collections.length > 0 && (
              <div className="mb-2 bg-input border border-border rounded-lg p-1 max-h-48 overflow-auto">
                <p className="text-xs text-muted px-2 py-1">Save to:</p>
                {collections.map((col) => (
                  <div key={col.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSaveToCollection(col.id, currentRequest);
                        setShowSaveMenu(false);
                      }}
                      className="w-full text-left px-2 py-1.5 text-xs text-muted hover:bg-surface-hover hover:text-primary rounded transition-colors cursor-pointer"
                    >
                      {col.name}
                    </button>
                    {col.folders.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          onSaveToCollection(col.id, currentRequest, f.id);
                          setShowSaveMenu(false);
                        }}
                        className="w-full text-left pl-5 pr-2 py-1 text-xs text-muted hover:bg-surface-hover hover:text-primary rounded transition-colors cursor-pointer"
                      >
                        ↳ {f.name}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {showNewCollection && (
              <div className="mb-2 flex gap-1 px-1">
                <input
                  type="text"
                  value={newCollectionName}
                  onChange={(e) => setNewCollectionName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newCollectionName.trim()) {
                      onCreateCollection(newCollectionName.trim());
                      setNewCollectionName('');
                      setShowNewCollection(false);
                    }
                  }}
                  placeholder="Collection name"
                  className="input-field !text-xs !py-1"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newCollectionName.trim()) {
                      onCreateCollection(newCollectionName.trim());
                      setNewCollectionName('');
                      setShowNewCollection(false);
                    }
                  }}
                  className="px-2 py-1 bg-orange-500 text-white text-xs rounded cursor-pointer"
                >
                  Add
                </button>
              </div>
            )}

            {collections.length === 0 ? (
              <p className="text-xs text-muted px-2 py-4 text-center">No collections yet</p>
            ) : (
              collections.map((col) => (
                <div key={col.id} className="mb-1">
                  <div className="flex items-center group">
                    <button
                      type="button"
                      onClick={() => toggle(col.id)}
                      className="flex-1 flex items-center gap-1 px-2 py-1.5 text-xs text-muted hover:text-primary transition-colors cursor-pointer"
                    >
                      {expanded.has(col.id) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                      <FolderOpen size={12} />
                      <span className="truncate">{col.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewFolderColId(col.id)}
                      className="p-1 text-muted hover:text-orange-400 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      title="Add folder"
                    >
                      <FolderPlus size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCollection(col.id)}
                      className="p-1 text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  {newFolderColId === col.id && (
                    <div className="flex gap-1 pl-5 pr-2 py-1">
                      <input
                        type="text"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newFolderName.trim()) {
                            onCreateFolder(col.id, newFolderName.trim());
                            setNewFolderName('');
                            setNewFolderColId(null);
                          }
                        }}
                        placeholder="Folder name"
                        className="input-field !text-xs !py-0.5"
                        autoFocus
                      />
                    </div>
                  )}

                  {expanded.has(col.id) && (
                    <>
                      {col.folders.map((f) => renderFolder(f, col.id))}
                      {col.requests.map((req) => renderRequest(req, col.id))}
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between px-2 py-1 mb-1">
              <span className="text-xs text-muted uppercase tracking-wider">Recent</span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs text-muted hover:text-red-400 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {filteredHistory.length === 0 ? (
              <p className="text-xs text-muted px-2 py-4 text-center">
                {search ? 'No matches' : 'No history yet'}
              </p>
            ) : (
              filteredHistory.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelectHistory(entry)}
                  className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-muted hover:text-primary hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <span
                    className={`px-1 py-0.5 rounded text-[10px] font-bold shrink-0 ${METHOD_COLORS[entry.request.method]}`}
                  >
                    {entry.request.method}
                  </span>
                  <span className="truncate flex-1 text-left">
                    {entry.request.name || entry.request.url}
                  </span>
                  <span className="text-muted/50 text-[10px] shrink-0">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
