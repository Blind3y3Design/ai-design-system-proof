import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { beforeAll, describe, expect, it } from 'vitest';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cssPath = path.join(packageRoot, 'dist/variables.css');
const tokensJsonPath = path.join(packageRoot, 'dist/tokens.json');

let css: string;

function parseDefinedVars(source: string): Map<string, string> {
  const defined = new Map<string, string>();
  for (const match of source.matchAll(/--([a-zA-Z0-9-]+)\s*:\s*([^;}]+);/g)) {
    const name = match[1];
    const value = match[2]?.trim();
    if (!name || !value) continue;
    const previous = defined.get(name);
    if (previous !== undefined && previous !== value) {
      throw new Error(`custom property --${name} declared twice with different values`);
    }
    defined.set(name, value);
  }
  return defined;
}

function collectVarReferences(source: string): string[] {
  return [...source.matchAll(/var\(\s*--([a-zA-Z0-9-]+)/g)].map((match) => match[1]!);
}

beforeAll(() => {
  execFileSync(process.execPath, ['scripts/build-tokens.mjs'], { cwd: packageRoot });
  css = readFileSync(cssPath, 'utf8');
});

describe('variables.css', () => {
  it('is produced by the build', () => {
    expect(css.length).toBeGreaterThan(0);
  });

  it('ships both the primitive and semantic layers', () => {
    expect(css).toMatch(/--ds-p-color-gray-500:/);
    expect(css).toMatch(/--ds-s-color-text-default:/);
  });

  it('emits semantic aliases as var() references to primitives', () => {
    expect(css).toMatch(/--ds-s-color-text-default:\s*var\(--ds-p-color-gray-900\)/);
    expect(css).toMatch(/--ds-s-space-md:\s*var\(--ds-p-space-200\)/);
  });

  it('declares every token exactly once', () => {
    expect(() => parseDefinedVars(css)).not.toThrow();
  });

  it('has no unresolved brace groups in any value', () => {
    for (const line of css.split('\n')) {
      const match = line.match(/^--[^:]+:\s*(.+);$/);
      if (match && match[1]!.includes('{')) {
        throw new Error(`unresolved reference in: ${line}`);
      }
    }
  });

  it('has every var() reference point at a defined custom property', () => {
    const defined = parseDefinedVars(css);
    for (const ref of collectVarReferences(css)) {
      expect(defined.has(ref), `var(--${ref}) is not defined`).toBe(true);
    }
  });

  it('contains the concrete token set from ADR-0005', () => {
    expect(css).toMatch(/--ds-p-color-blue-500:/);
    expect(css).toMatch(/--ds-p-color-green-500:/);
    expect(css).toMatch(/--ds-p-color-red-500:/);
    expect(css).toMatch(/--ds-p-color-amber-500:/);
    expect(css).toMatch(/--ds-p-space-100:/);
    expect(css).toMatch(/--ds-p-border-width-100:/);
    expect(css).toMatch(/--ds-p-border-style-solid:/);
    expect(css).toMatch(/--ds-s-color-border-default:/);
    expect(css).toMatch(/--ds-p-radius-200:/);
    expect(css).toMatch(/--ds-p-font-family-sans:/);
    expect(css).toMatch(/--ds-s-font-family-sans:/);
    for (const role of ['display', 'heading', 'body', 'caption', 'control']) {
      expect(css).toMatch(new RegExp(`--ds-s-font-size-${role}:`));
      expect(css).toMatch(new RegExp(`--ds-s-font-weight-${role}:`));
      expect(css).toMatch(new RegExp(`--ds-s-font-line-height-${role}:`));
    }
    expect(css).toMatch(/--ds-s-space-xs:/);
    expect(css).toMatch(/--ds-s-space-sm:/);
    expect(css).toMatch(/--ds-s-space-md:/);
    expect(css).toMatch(/--ds-s-space-lg:/);
    expect(css).toMatch(/--ds-s-shadow-level-1:/);
    expect(css).toMatch(/--ds-s-shadow-level-2:/);
  });
});

describe('dist/tokens.json', () => {
  it('is a valid JSON export of the merged DTCG tree', () => {
    const tokens = JSON.parse(readFileSync(tokensJsonPath, 'utf8'));
    expect(tokens.ds.p.color.gray['50'].$value).toBe('#f9fafb');
    expect(tokens.ds.s.space.md.$value).toBe('{ds.p.space.200}');
    expect(tokens.ds.s.color.text.default.$value).toBe('{ds.p.color.gray.900}');
  });
});

describe('contract token integrity (ADR-0009)', () => {
  const contractsDir = path.resolve(packageRoot, '../components/contracts');

  function resolveToken(ref: string, tokenTree: Record<string, unknown>): boolean {
    const segments = ref.replace(/^{/, '').replace(/}$/, '').split('.').filter((s) => !s.startsWith('{'));
    let node: unknown = tokenTree;
    for (const segment of segments) {
      if (!node || typeof node !== 'object' || !(segment in (node as Record<string, unknown>))) {
        return false;
      }
      node = (node as Record<string, unknown>)[segment];
    }
    return Boolean(node) && typeof node === 'object' && '$value' in (node as Record<string, unknown>);
  }

  function collectRefs(value: unknown, refs: string[]): void {
    if (typeof value === 'string' && value.startsWith('{')) {
      refs.push(value);
    } else if (value && typeof value === 'object') {
      for (const child of Object.values(value as Record<string, unknown>)) {
        collectRefs(child, refs);
      }
    }
  }

  it('every contract token binding resolves in the emitted token set', () => {
    const tokenTree = JSON.parse(readFileSync(tokensJsonPath, 'utf8')) as Record<string, unknown>;
    const contractFiles = readdirSync(contractsDir).filter((f) => f.endsWith('.contract.json'));
    expect(contractFiles.length).toBeGreaterThan(0);
    const refs: string[] = [];
    for (const file of contractFiles) {
      const contract = JSON.parse(readFileSync(path.join(contractsDir, file), 'utf8'));
      collectRefs(contract, refs);
    }
    const missing = refs.filter((ref) => !resolveToken(ref, tokenTree));
    expect(missing, `unresolved contract bindings: ${missing.join(', ')}`).toEqual([]);
  });

  it('every contract binding var() name is defined in the emitted variables.css', () => {
    const defined = parseDefinedVars(css);
    const contractFiles = readdirSync(contractsDir).filter((f) => f.endsWith('.contract.json'));
    const refs: string[] = [];
    for (const file of contractFiles) {
      const contract = JSON.parse(readFileSync(path.join(contractsDir, file), 'utf8'));
      collectRefs(contract, refs);
    }
    const names = refs.map((ref) => ref.replace(/^{/, '').replace(/}$/, '').split('.').join('-'));
    for (const name of names) {
      expect(defined.has(name), `--${name} is not defined in variables.css`).toBe(true);
    }
  });
});
