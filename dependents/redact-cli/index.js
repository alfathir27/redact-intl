'use strict';
// Programmatic entry: same behaviour as the binary, without touching argv.

const fs = require('fs');
const { Readable } = require('stream');
const { mask, countries } = require('@alfathir27/redact-intl');

/** Redact a single string. */
function redact(text, opts = {}) {
  return mask(text, { style: opts.style || 'partial', countries: opts.countries });
}

/** Redact a file in place-safe fashion and return the new content. */
function redactFile(path, opts = {}) {
  return redact(fs.readFileSync(path, 'utf8'), opts);
}

/** Redact a readable stream into a writable one. */
function redactStream(input, output, opts = {}) {
  let buf = '';
  input.setEncoding('utf8');
  input.on('data', (chunk) => (buf += chunk));
  input.on('end', () => {
    output.write(redact(buf, opts));
    output.end();
  });
  return output;
}

module.exports = { redact, redactFile, redactStream, countries };
