import { useRef } from 'react';
import { Download, Upload } from 'lucide-react';
import { Modal } from './Modal';
import { importPostmanCollection, importPostmanEnvironment } from '../lib/postman';
import type { Collection, Environment, ExportData } from '../types';
import { migrateCollection } from '../utils';

interface ImportExportModalProps {
  open: boolean;
  onClose: () => void;
  collections: Collection[];
  environments: Environment[];
  onImport: (collections: Collection[], environments: Environment[]) => void;
}

export function ImportExportModal({
  open,
  onClose,
  collections,
  environments,
  onImport,
}: ImportExportModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data: ExportData = {
      version: '1.0',
      collections,
      environments,
      exportedAt: Date.now(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `postwoman-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        const newCollections: Collection[] = [];
        const newEnvs: Environment[] = [];

        if (data.collections) {
          newCollections.push(...data.collections.map(migrateCollection));
        } else if (data.info || data.item) {
          newCollections.push(...importPostmanCollection(data));
        } else if (data.values) {
          newEnvs.push(...importPostmanEnvironment(data));
        } else if (Array.isArray(data)) {
          data.forEach((item) => {
            if (item.info || item.item) newCollections.push(...importPostmanCollection(item));
            else if (item.values) newEnvs.push(...importPostmanEnvironment(item));
          });
        }

        onImport(newCollections, newEnvs);
        onClose();
      } catch {
        alert('Failed to import file. Make sure it is valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <Modal open={open} onClose={onClose} title="Import / Export" wide>
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="text-sm font-medium text-primary mb-2">Export</h3>
          <p className="text-xs text-muted mb-3">
            Download all collections and environments as JSON.
          </p>
          <button type="button" onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <Download size={14} />
            Export Data
          </button>
        </div>

        <div className="border-t border-border pt-4">
          <h3 className="text-sm font-medium text-primary mb-2">Import</h3>
          <p className="text-xs text-muted mb-3">
            Supports Postwoman JSON export and Postman Collection v2.1 / Environment format.
          </p>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFile} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="btn-secondary flex items-center gap-2"
          >
            <Upload size={14} />
            Import JSON File
          </button>
        </div>
      </div>
    </Modal>
  );
}
