import { useEffect } from 'react';

interface ShortcutHandlers {
  onSend?: () => void;
  onNewTab?: () => void;
  onCloseTab?: () => void;
  onSearch?: () => void;
  onImportCurl?: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key === 'Enter') {
        e.preventDefault();
        handlers.onSend?.();
      }
      if (mod && e.key === 't') {
        e.preventDefault();
        handlers.onNewTab?.();
      }
      if (mod && e.key === 'w') {
        e.preventDefault();
        handlers.onCloseTab?.();
      }
      if (mod && e.key === 'k') {
        e.preventDefault();
        handlers.onSearch?.();
      }
      if (mod && e.shiftKey && e.key === 'I') {
        e.preventDefault();
        handlers.onImportCurl?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers]);
}
