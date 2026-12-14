// Bulletproof React's architecture rules, enforced for oxlint (see AGENTS.md → Architecture).
// Imports flow one way: shared (components, hooks, lib, stores, types, utils, config, assets,
// testing) → features → app. A feature never imports another feature or the app layer.
import path from 'node:path';

const SRC = path.resolve(import.meta.dirname, '../src');
const SHARED = new Set([
  'assets',
  'components',
  'config',
  'hooks',
  'lib',
  'stores',
  'testing',
  'types',
  'utils',
]);

// Which layer a file in src/ belongs to, and the folder it may reach with relative imports.
function moduleOf(file) {
  const rel = path.relative(SRC, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
  const [top, name] = rel.split(path.sep);
  if (top === 'features') return { layer: 'feature', name, root: path.join(SRC, top, name) };
  if (top === 'app') return { layer: 'app', root: path.join(SRC, top) };
  if (SHARED.has(top)) return { layer: 'shared', root: path.join(SRC, top) };
  return { layer: 'entry', root: SRC };
}

function resolve(specifier, importer) {
  if (specifier.startsWith('@/')) return path.join(SRC, specifier.slice(2));
  if (specifier.startsWith('.')) return path.resolve(path.dirname(importer), specifier);
  return null;
}

function sourceOf(node) {
  const source = node.type === 'ImportExpression' ? node.source : node.source;
  return source?.type === 'Literal' && typeof source.value === 'string' ? source : null;
}

const importBoundaries = {
  meta: {
    type: 'problem',
    docs: { description: 'Enforce the shared → features → app import direction.' },
  },
  create(context) {
    const importer = context.filename;
    const from = moduleOf(importer);
    if (!from) return {};

    function check(node) {
      const source = sourceOf(node);
      if (!source) return;
      const target = resolve(source.value, importer);
      if (!target) return;
      const to = moduleOf(target);
      if (!to) return;

      let message;
      if (from.layer === 'shared' && to.layer === 'feature') {
        message = `Shared code (src/${path.relative(SRC, from.root)}) can't import a feature. Move the code it needs into shared code, or pass it in as a prop or argument.`;
      } else if (from.layer !== 'app' && from.layer !== 'entry' && to.layer === 'app') {
        message =
          'Only the app layer imports from src/app. Pass what the feature needs as props or callbacks.';
      } else if (from.layer === 'feature' && to.layer === 'feature' && from.name !== to.name) {
        message = `Feature "${from.name}" can't import feature "${to.name}". Compose them in src/app, or move the shared part to src/components, src/hooks, src/lib or src/utils.`;
      } else if (source.value.startsWith('.') && to.root !== from.root) {
        message = `Use the "@/" alias for imports outside ${from.layer === 'feature' ? `feature "${from.name}"` : `src/${path.relative(SRC, from.root) || ''}`}.`;
      }
      if (message) context.report({ node: source, message });
    }

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};

const noBarrelFiles = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Import modules directly instead of re-exporting them from index files.' },
  },
  create(context) {
    function check(node) {
      if (!node.source) return;
      context.report({
        node,
        message:
          'Re-exports make barrel files, which hurt tree shaking. Import from the module itself.',
      });
    }
    return { ExportNamedDeclaration: check, ExportAllDeclaration: check };
  },
};

export default {
  meta: { name: 'architecture' },
  rules: {
    'import-boundaries': importBoundaries,
    'no-barrel-files': noBarrelFiles,
  },
};
