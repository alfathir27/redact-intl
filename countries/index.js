'use strict';
// Loader for country modules. Adding a country = dropping a file here, nothing else.
const fs = require('fs');
const path = require('path');

const modules = fs
  .readdirSync(__dirname)
  .filter((f) => f.endsWith('.js') && f !== 'index.js' && !f.startsWith('_'))
  .map((f) => {
    const m = require(path.join(__dirname, f));
    for (const key of ['code', 'patterns', 'validate', 'mask']) {
      if (!m[key]) throw new Error(`countries/${f}: missing ${key}`);
    }
    if (!Array.isArray(m.patterns) || !m.patterns.every((p) => p instanceof RegExp && p.global)) {
      throw new Error(`countries/${f}: patterns must be a non-empty array of global RegExp`);
    }
    return Object.freeze(m);
  })
  .sort((a, b) => a.code.localeCompare(b.code));

const registry = new Map(modules.map((m) => [m.code, m]));
const codes = Object.freeze(modules.map((m) => m.code));

module.exports = { modules, registry, codes };
