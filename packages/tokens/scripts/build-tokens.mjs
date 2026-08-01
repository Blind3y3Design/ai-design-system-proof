import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import StyleDictionary from 'style-dictionary';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const sd = new StyleDictionary({
  log: {
    verbosity: 'default',
  },
  source: ['tokens/primitive/**/*.tokens.json', 'tokens/semantic/**/*.tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      options: {
        outputReferences: true,
        showFileHeader: false,
      },
      buildPath: 'dist/',
      files: [
        {
          destination: 'variables.css',
          format: 'css/variables',
        },
      ],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();

function deepMerge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      target[key] = deepMerge(target[key] ?? {}, value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

const primitive = JSON.parse(
  await readFile(path.join(packageRoot, 'tokens/primitive/primitive.tokens.json'), 'utf8'),
);
const semantic = JSON.parse(
  await readFile(path.join(packageRoot, 'tokens/semantic/semantic.tokens.json'), 'utf8'),
);
const merged = deepMerge(deepMerge({}, primitive), semantic);

await writeFile(path.join(packageRoot, 'dist/tokens.json'), JSON.stringify(merged, null, 2));
