#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { mask, find, countries } = require('./index');

const args = process.argv.slice(2);
const opts = {};
let mode = 'mask';
const files = [];

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-p' || a === '--partial') opts.style = 'partial';
  else if (a === '-f' || a === '--full') opts.style = 'full';
  else if (a === '-d' || a === '--hash') opts.style = 'hash';
  else if (a === '-s' || a === '--style') opts.style = String(args[++i] || 'partial');
  else if (a === '-l' || a === '--list') mode = 'list';
  else if (a === '--countries') opts.countries = String(args[++i] || '').split(',').filter(Boolean);
  else if (a === '--kinds') opts.kinds = String(args[++i] || '').split(',').filter(Boolean);
  else if (a === '-c' || a === '--countries-list') {
    console.log(countries().map((c) => `${c.code}\t${c.name}`).join('\n'));
    process.exit(0);
  } else if (a === '-v' || a === '--version') {
    console.log(require('./package.json').version);
    process.exit(0);
  } else if (a === '--help' || a === '-?') {
    console.log(`redact-intl — redact national identifiers, emails and phone numbers

Usage:
  redact-intl [options] [files...]        no files = read stdin
  echo "NIK 3171012301900001" | redact-intl
  redact-intl --countries br,pl dump.json
  redact-intl -l app.log                  list findings instead of rewriting

Options:
  -p, --partial          keep a prefix and suffix (default)
  -f, --full             hide completely
  -d, --hash             replace with <kind:hash>
  -l, --list             list findings
      --countries a,b    only these country codes
      --kinds a,b        only these kinds
  -c, --countries-list   list supported countries
  -v, --version`);
    process.exit(0);
  } else files.push(a);
}

function run(text) {
  if (mode === 'list') {
    const hits = find(text, opts);
    if (!hits.length) return '';
    return hits
      .map((h) => `${h.kind}\t${h.start}-${h.end}\t${h.valid === false ? 'INVALID: ' + h.reason : 'ok'}`)
      .join('\n') + '\n';
  }
  return mask(text, opts);
}

if (files.length) {
  for (const f of files) process.stdout.write(run(fs.readFileSync(f, 'utf8')));
} else {
  let buf = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => (buf += d));
  process.stdin.on('end', () => process.stdout.write(run(buf)));
}
