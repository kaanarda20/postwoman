import { useState } from 'react';
import { Plus, Trash2, Globe, Settings } from 'lucide-react';
import { Modal } from './Modal';
import { KeyValueEditor } from './KeyValueEditor';
import type { Environment } from '../types';
import { createKeyValue, generateId } from '../utils';

interface EnvironmentManagerProps {
  environments: Environment[];
  activeEnvId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (envs: Environment[]) => void;
}

export function EnvironmentManager({
  environments,
  activeEnvId,
  onSelect,
  onUpdate,
}: EnvironmentManagerProps) {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeEnv = environments.find((e) => e.id === activeEnvId);

  const createEnv = () => {
    const env: Environment = {
      id: generateId(),
      name: `Environment ${environments.length + 1}`,
      variables: [createKeyValue('baseUrl', 'https://api.example.com')],
    };
    onUpdate([...environments, env]);
    setEditingId(env.id);
  };

  const updateEnv = (id: string, partial: Partial<Environment>) => {
    onUpdate(environments.map((e) => (e.id === id ? { ...e, ...partial } : e)));
  };

  const deleteEnv = (id: string) => {
    onUpdate(environments.filter((e) => e.id !== id));
    if (activeEnvId === id) onSelect(null);
    if (editingId === id) setEditingId(null);
  };

  return (
    <>
      <div className="flex items-center gap-1">
        <Globe size={14} className="text-muted shrink-0" />
        <select
          value={activeEnvId || ''}
          onChange={(e) => onSelect(e.target.value || null)}
          className="bg-transparent text-xs text-primary border-none outline-none cursor-pointer max-w-[120px] truncate"
        >
          <option value="">No Environment</option>
          {environments.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="p-1 text-muted hover:text-orange-400 transition-colors cursor-pointer"
          title="Manage environments"
        >
          <Settings size={13} />
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Environments" wide>
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted">
              Use <code className="text-orange-400">{'{{variable}}'}</code> in URLs, headers and body.
            </p>
            <button type="button" onClick={createEnv} className="btn-secondary flex items-center gap-1 text-xs">
              <Plus size={12} />
              New
            </button>
          </div>

          {environments.length === 0 ? (
            <p className="text-sm text-muted text-center py-6">No environments yet</p>
          ) : (
            <div className="flex flex-col gap-3">
              {environments.map((env) => (
                <div key={env.id} className="border border-border rounded-lg overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2 bg-surface-hover">
                    <input
                      type="text"
                      value={env.name}
                      onChange={(e) => updateEnv(env.id, { name: e.target.value })}
                      className="flex-1 bg-transparent text-sm font-medium text-primary outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setEditingId(editingId === env.id ? null : env.id)}
                      className="text-xs text-muted hover:text-primary cursor-pointer"
                    >
                      {editingId === env.id ? 'Collapse' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEnv(env.id)}
                      className="p-1 text-muted hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {editingId === env.id && (
                    <div className="p-3">
                      <KeyValueEditor
                        items={env.variables}
                        onChange={(variables) => updateEnv(env.id, { variables })}
                        keyPlaceholder="Variable"
                        valuePlaceholder="Value"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeEnv && (
            <p className="text-xs text-muted">
              Active: <span className="text-orange-400">{activeEnv.name}</span> ({activeEnv.variables.filter((v) => v.enabled).length} variables)
            </p>
          )}
        </div>
      </Modal>
    </>
  );
}
