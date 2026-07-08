import type { Environment, KeyValue } from '../types';

const VAR_PATTERN = /\{\{([^}]+)\}\}/g;

export function substituteVariables(text: string, variables: KeyValue[]): string {
  const map = new Map<string, string>();
  variables
    .filter((v) => v.enabled && v.key.trim())
    .forEach((v) => map.set(v.key.trim(), v.value));

  return text.replace(VAR_PATTERN, (_, key: string) => {
    const trimmed = key.trim();
    return map.has(trimmed) ? map.get(trimmed)! : `{{${trimmed}}}`;
  });
}

export function substituteKeyValues(items: KeyValue[], variables: KeyValue[]): KeyValue[] {
  return items.map((item) => ({
    ...item,
    key: substituteVariables(item.key, variables),
    value: substituteVariables(item.value, variables),
  }));
}

export function getActiveVariables(env: Environment | null): KeyValue[] {
  return env?.variables ?? [];
}
