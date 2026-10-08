'use strict';
/**
 * redact-intl — detect and redact national identifiers across countries, plus emails
 * and phone numbers, so records can leave a trust boundary (logs, CSV exports,
 * analytics payloads) without leaving live identifiers behind.
 *
 * Zero dependency. Country rules are pluggable: see countries/_template.js.
 */

const { modules, registry, codes } = require('./countries');

const UNIVERSAL = [
  ['email', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
  ['phone', /(?<![\d+])\+?\d{1,3}[ -]?\(?\d{1,4}\)?(?:[ -]?\d{2,4}){2,4}(?!\d)/g],
];

const STYLES = ['partial', 'full', 'hash'];

function digits(s) {
  return String(s).replace(/\D/g, '');
}

function hash(m, kind) {
  let h = 2166136261;
  for (let i = 0; i < m.length; i++) {
    h ^= m.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `<${kind}:${h.toString(16)}>`;
}

/**
 * Find every identifier in `text`.
 * @param {string} text
 * @param {{countries?: string[], kinds?: string[]}} [opts]
 * @returns {Array<{kind: string, value: string, start: number, end: number, valid?: boolean, reason?: string, meta?: object}>}
 */
function find(text, opts = {}) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const active = opts.countries ? opts.countries.map((c) => c.toLowerCase()) : codes;
  const kinds = opts.kinds ? new Set(opts.kinds) : null;
  const candidates = [];

  const push = (kind, pattern, validator, priority = 1, order = 0) => {
    if (kinds && !kinds.has(kind)) return;
    pattern.lastIndex = 0;
    let m;
    while ((m = pattern.exec(text)) !== null) {
      if (m[0].length === 0) {
        pattern.lastIndex += 1;
        continue;
      }
      const hit = { kind, value: m[0], start: m.index, end: m.index + m[0].length, priority, order };
      if (validator) Object.assign(hit, validator(m[0]));
      candidates.push(hit);
    }
  };

  for (const [kind, pattern] of UNIVERSAL) push(kind, pattern, null, 1);

  active.forEach((code, i) => {
    const country = registry.get(code);
    if (!country) throw new RangeError(`unknown country code: ${code}`);
    for (const pattern of country.patterns) push(country.code, pattern, (v) => country.validate(v), 0, i);
  });

  // earlier match wins; a country rule beats a generic one at the same offset; longer wins
  // inside the same priority; between two equally long country rules the caller's `countries`
  // order decides (11-digit CPF and PESEL genuinely overlap); nested matches are dropped
  candidates.sort((a, b) => a.start - b.start || a.priority - b.priority || b.end - a.end || a.order - b.order);

  const found = [];
  let boundary = -1;
  for (const c of candidates) {
    if (c.start < boundary) continue;
    boundary = c.end;
    found.push(c);
  }
  return found;
}

function replace(hit, style) {
  if (style === 'full') return `[${hit.kind}]`;
  if (style === 'hash') return hash(hit.value, hit.kind);
  const country = registry.get(hit.kind);
  if (country) return country.mask(hit.value);
  if (hit.kind === 'email') {
    const [user, domain] = hit.value.split('@');
    return `${user.slice(0, 2)}${'*'.repeat(Math.max(1, user.length - 2))}@${domain}`;
  }
  const d = digits(hit.value);
  return `${d.slice(0, 3)}${'*'.repeat(Math.max(0, d.length - 5))}${d.slice(-2)}`;
}

/**
 * Redact every identifier in `text`.
 * @param {string} text
 * @param {{style?: 'partial'|'full'|'hash', countries?: string[], kinds?: string[]}} [opts]
 */
function mask(text, opts = {}) {
  const style = opts.style || 'partial';
  if (!STYLES.includes(style)) throw new RangeError(`unknown style: ${style}`);
  let out = '';
  let pos = 0;
  for (const hit of find(text, opts)) {
    out += text.slice(pos, hit.start) + replace(hit, style);
    pos = hit.end;
  }
  return out + text.slice(pos);
}

/** Redact string values inside an object/array, recursively; cyclic references are safe. */
function maskObject(value, opts = {}) {
  const seen = new WeakSet();
  const walk = (v) => {
    if (typeof v === 'string') return mask(v, opts);
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      if (seen.has(v)) return '[cycle]';
      seen.add(v);
      const out = {};
      for (const [k, x] of Object.entries(v)) out[k] = walk(x);
      return out;
    }
    return v;
  };
  return walk(value);
}

/** Supported countries, e.g. `[{ code: 'br', name: 'Brazil' }]`. */
function countries() {
  return modules.map((m) => ({ code: m.code, name: m.name }));
}

module.exports = { find, mask, maskObject, countries, digits };
