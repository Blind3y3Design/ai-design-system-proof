import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContractSet } from '@ds-contracts/schema';

const here = path.dirname(fileURLToPath(import.meta.url));
const contractsDir = path.join(here, '..', 'contracts');
const tokenTree = JSON.parse(
  fs.readFileSync(path.join(here, '..', '..', 'tokens', 'dist', 'tokens.json'), 'utf8')
);

const files = fs.readdirSync(contractsDir).filter((f) => f.endsWith('.contract.json'));
const contracts = files.map((f) => JSON.parse(fs.readFileSync(path.join(contractsDir, f), 'utf8')));

const schema = validateContractSet(contracts);
if (!schema.ok) {
  console.error('SCHEMA FAIL');
  for (const e of schema.errors) console.error('  ' + e);
  process.exit(1);
}
console.log('validateContractSet ok:', contracts.length, 'contract(s)');

function resolveToken(ref) {
  const inner = ref.replace(/^{/, '').replace(/}$/, '');
  const segments = inner.split('.').filter((s) => !s.startsWith('{'));
  let node = tokenTree;
  for (const seg of segments) {
    if (!node || typeof node !== 'object' || !(seg in node)) return false;
    node = node[seg];
  }
  return Boolean(node) && typeof node === 'object' && Object.prototype.hasOwnProperty.call(node, '$value');
}

const refs = [];
function collect(o, at) {
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === 'string' && v.startsWith('{')) refs.push({ ref: v, at: at + '.' + k });
    else if (v && typeof v === 'object') collect(v, at + '.' + k);
  }
}
for (const contract of contracts) {
  collect(contract, contract.name);
}

const missing = refs.filter((r) => !resolveToken(r.ref));
if (missing.length > 0) {
  console.error('TOKEN RESOLUTION FAIL');
  for (const m of missing) console.error('  ' + m.ref + ' @ ' + m.at);
  process.exit(1);
}
console.log('token refs resolve:', refs.length, 'binding(s)');

const variablesCss = fs.readFileSync(
  path.join(here, '..', '..', 'tokens', 'dist', 'variables.css'),
  'utf8'
);
const definedVars = new Set(
  [...variablesCss.matchAll(/--([a-zA-Z0-9-]+)\s*:/g)].map((m) => m[1])
);
const cssModules = fs
  .readdirSync(path.join(here, '..', 'src'), { recursive: true })
  .filter((f) => typeof f === 'string' && f.endsWith('.module.css'));

const unresolvedRefs = [];
for (const file of cssModules) {
  const source = fs.readFileSync(path.join(here, '..', 'src', file), 'utf8');
  for (const m of source.matchAll(/var\(\s*--([a-zA-Z0-9-]+)/g)) {
    if (!definedVars.has(m[1])) {
      unresolvedRefs.push(`${file} references --${m[1]}`);
    }
  }
}
if (unresolvedRefs.length > 0) {
  console.error('CSS MODULE VAR REF FAIL');
  for (const u of unresolvedRefs) console.error('  ' + u);
  process.exit(1);
}
console.log('css module var() refs resolve: ' + cssModules.length + ' module(s) clean');
