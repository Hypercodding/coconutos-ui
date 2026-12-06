// Reads every exported `…Props` interface in ../src and writes generated/props.json:
// { InterfaceName: [{ name, type, optional, description, default }] }.
// Only props declared by the interface itself are listed (inherited HTML attributes are left out).
import ts from 'typescript';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const program = ts.createProgram([join(root, 'src/index.ts'), join(root, 'src/portal/index.ts')], {
  jsx: ts.JsxEmit.ReactJSX, strict: true, moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, skipLibCheck: true,
});
const checker = program.getTypeChecker();
const out = {};

for (const sf of program.getSourceFiles()) {
  if (!sf.fileName.includes('/src/') || sf.fileName.includes('node_modules')) continue;
  ts.forEachChild(sf, (node) => {
    if (!ts.isInterfaceDeclaration(node) || !node.name.text.endsWith('Props')) return;
    if (!node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return;
    const props = [];
    for (const m of node.members) {
      if (!ts.isPropertySignature(m) && !ts.isMethodSignature(m)) continue;
      const name = m.name.getText(sf).replace(/^'|'$/g, '');
      const type = m.type ? m.type.getText(sf).replace(/\s+/g, ' ') : checker.typeToString(checker.getTypeAtLocation(m));
      const docs = ts.getJSDocCommentsAndTags(m);
      let description = '';
      let def;
      for (const d of docs) {
        if (ts.isJSDoc(d)) {
          description = ts.getTextOfJSDocComment(d.comment) ?? '';
          for (const t of d.tags ?? []) if (t.tagName.text === 'default') def = ts.getTextOfJSDocComment(t.comment);
        }
      }
      props.push({ name, type, optional: !!m.questionToken, description: description.trim(), default: def });
    }
    const heritage = node.heritageClauses?.flatMap((h) => h.types.map((t) => t.getText(sf).replace(/\s+/g, ' '))) ?? [];
    out[node.name.text] = { file: sf.fileName.split('/src/')[1], extends: heritage, props };
  });
}

// Defaults written in destructuring: `function X({ size = 'md' })` → add to the table.
for (const sf of program.getSourceFiles()) {
  if (!sf.fileName.includes('/src/') || sf.fileName.includes('node_modules')) continue;
  const visit = (node) => {
    const fn = ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node) ? node : null;
    if (fn && fn.parameters[0] && ts.isObjectBindingPattern(fn.parameters[0].name) && fn.parameters[0].type) {
      const typeName = fn.parameters[0].type.getText(sf).match(/^(\w+Props)/)?.[1];
      const entry = typeName && out[typeName];
      if (entry) for (const el of fn.parameters[0].name.elements) {
        if (!el.initializer) continue;
        const key = (el.propertyName ?? el.name).getText(sf);
        const p = entry.props.find((x) => x.name === key);
        if (p && p.default === undefined) p.default = el.initializer.getText(sf);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

mkdirSync(join(here, '..', 'generated'), { recursive: true });
writeFileSync(join(here, '..', 'generated', 'props.json'), JSON.stringify(out, null, 1));
console.log(`props: ${Object.keys(out).length} interfaces`);
