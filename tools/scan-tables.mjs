import fs from 'node:fs'; import * as acorn from 'acorn'; import * as walk from 'acorn-walk';
const file = process.argv[2], key = process.argv[3] || 'nitin';
const src = fs.readFileSync(file, 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const kname = p => p.key && (p.key.name ?? p.key.value);
const out = [];
walk.ancestor(ast, { ObjectExpression(node, anc) {
  const names = node.properties.map(kname);
  if (!names.includes(key)) return;
  const par = anc[anc.length - 2];
  let owner = par.type === 'VariableDeclarator' ? par.id.name : par.type === 'AssignmentExpression' ? src.slice(par.left.start, par.left.end) : par.type === 'Property' ? '.' + kname(par) : par.type;
  out.push({ line: node.loc.start.line, owner, nkeys: names.length, hasModi: names.includes('modi'), valKind: node.properties.find(p => kname(p) === key)?.value.type });
}});
for (const o of out) console.log(JSON.stringify(o));
