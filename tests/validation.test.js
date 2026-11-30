// Checks which argument names the options page accepts. Run with: node tests/validation.test.js
// Every case is printed; a mismatch is logged with console.error() and the exit code becomes 1.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'options', 'validation.js'), 'utf8');
const context = { commands: [] };
vm.createContext(context);
vm.runInContext(source, context);
const valid = (name) => context.argumentProblem({ args: [] }, { name }) === '';

const cases = [
  ['review', true],
  ['--full', true],
  ['review this', true],
  ['--limit=5', true],
  ['--limit=', true],
  ['update --limit=', true],
  ['--limit= -h', true],
  ['--limit="two words"', false],
  ['=5', false],
  ['--limit = 5', false],
  ['', false],
];

let failures = 0;
for (const [name, expected] of cases) {
  const actual = valid(name);
  const pass = actual === expected;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${JSON.stringify(name)} -> ${actual ? 'accepted' : 'rejected'}`);
  if (!pass) {
    failures++;
    console.error(`  expected ${expected ? 'accepted' : 'rejected'}`);
  }
}
console.log(`\n${cases.length - failures} of ${cases.length} passed`);
if (failures) process.exitCode = 1;
