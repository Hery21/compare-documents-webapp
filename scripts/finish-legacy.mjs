// Finishes the iOS 9 build. The bundler adds helper code with arrow functions after transpiling,
// which Safari 9 cannot parse, so lower those, then fail if any newer syntax is left.
import { transformAsync } from '@babel/core';
import { Parser } from 'acorn';
import { simple } from 'acorn-walk';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Safari 9 has much of ES2015 (classes, template literals) but not these.
const MISSING = ['ArrowFunctionExpression', 'ObjectPattern', 'ArrayPattern', 'AssignmentPattern'];
MISSING.push('RestElement');

const files = readdirSync('dist/assets').filter((name) => /legacy.*\.js$|worker.*\.js$/.test(name));
if (!files.length) throw new Error('No legacy files found in dist/assets');

for (const name of files) {
  const found = new Set();
  try {
    const path = `dist/assets/${name}`;
    const { code } = await transformAsync(readFileSync(path, 'utf8'), {
      babelrc: false,
      configFile: false,
      compact: true,
      sourceType: 'script',
      plugins: ['@babel/plugin-transform-arrow-functions'],
    });
    writeFileSync(path, code);
    const tree = Parser.parse(code, { ecmaVersion: 2015 });
    simple(tree, Object.fromEntries(MISSING.map((type) => [type, () => found.add(type)])));
  } catch (error) {
    found.add(error.message);
  }
  if (found.size) {
    console.error(`${name}: ${[...found].join(', ')}`);
    process.exitCode = 1;
  }
}
console.log(`Checked ${files.length} legacy files for Safari 9`);
