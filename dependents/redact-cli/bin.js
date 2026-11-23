#!/usr/bin/env node
'use strict';
// Thin command line wrapper around @alfathir27/redact-intl.

const fs = require('fs');
const { mask, countries } = require('@alfathir27/redact-intl');
const pkg = require('./package.json');

const args = process.argv.slice(2);
const opts = { style: 'partial', countries: null };
const files = [];

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === '-h' || arg === '--help') {
    process.stdout.write(
      'Usage: redact-intl [options] [file...]\n\n' +
        '  -s, --style <partial|full|hash>  redaction style (default: partial)\n' +
        '  -c, --countries <id,br>          limit country rules\n' +
        '  -l, --list                       list supported countries\n' +
        '  -v, --version                    print version\n\n' +
        'Reads stdin when no file is given.\n'
    );
    process.exit(0);
  } else if (arg === '-v' || arg === '--version') {
    process.stdout.write(pkg.version + '\n');
    process.exit(0);
  } else if (arg === '-l' || arg === '--list') {
    countries().forEach((c) => process.stdout.write(`${c.code}\t${c.name}\n`));
    process.exit(0);
  } else if (arg === '-s' || arg === '--style') {
    opts.style = args[++i];
    if (!['partial', 'full', 'hash'].includes(opts.style)) {
      process.stderr.write(`unknown style: ${opts.style}\n`);
      process.exit(2);
    }
  } else if (arg === '-c' || arg === '--countries') {
    opts.countries = args[++i].split(',').map((c) => c.trim().toLowerCase());
  } else if (arg.startsWith('-')) {
    process.stderr.write(`unknown option: ${arg}\n`);
    process.exit(2);
  } else {
    files.push(arg);
  }
}

const run = (text) => process.stdout.write(mask(text, opts));

if (files.length === 0) {
  let buf = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (buf += chunk));
  process.stdin.on('end', () => run(buf));
} else {
  for (const file of files) run(fs.readFileSync(file, 'utf8'));
}
