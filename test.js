'use strict';
const assert = require('assert');
const { find, mask, maskObject, countries } = require('./index');
const id = require('./countries/id');
const br = require('./countries/br');
const pl = require('./countries/pl');
const ind = require('./countries/in');

const NIK = '3171012301900001';
const NIK_F = '3171016301900001';
const CPF = '111.444.777-35';
const PESEL = '44051401359';
const AADHAAR = '2345 6789 0124';

// --- registry
assert.deepStrictEqual(countries().map((c) => c.code), ['br', 'id', 'in', 'pl']);
assert.throws(() => find('x', { countries: ['zz'] }), RangeError);
assert.throws(() => mask('x', { style: 'fancy' }), RangeError);

// --- Indonesia: structure only, no network
assert.strictEqual(id.validate(NIK).valid, true);
assert.strictEqual(id.validate(NIK).meta.sex, 'M');
assert.strictEqual(id.validate(NIK_F).meta.sex, 'F');
assert.strictEqual(id.validate('9971012301900001').valid, false); // unknown province
assert.strictEqual(id.validate('3171012313900001').valid, false); // month 13
assert.strictEqual(id.validate('3171012301900000').valid, false); // serial 0000
assert.match(id.validate('9971012301900001').reason, /province/);

// --- Brazil: modulo-11 double check digit
assert.strictEqual(br.validate(CPF).valid, true);
assert.strictEqual(br.validate('111.444.777-36').valid, false); // wrong check digit
assert.strictEqual(br.validate('111.111.111-11').valid, false); // all identical

// --- Poland: PESEL checksum + century offset
assert.strictEqual(pl.validate(PESEL).valid, true);
assert.strictEqual(pl.validate(PESEL).meta.born, '1944-05-14');
assert.strictEqual(pl.validate('02270803624').meta.born, '2002-07-08'); // +20 century offset
assert.strictEqual(pl.validate('02270803628').valid, false);
assert.strictEqual(pl.validate('44051401358').valid, false);

// --- India: Verhoeff
assert.strictEqual(ind.validate(AADHAAR).valid, true);
assert.strictEqual(ind.validate('2345 6789 0123').valid, false);
assert.strictEqual(ind.validate('0345 6789 0124').valid, false); // starts with 0

// --- masking keeps the shape
assert.strictEqual(mask(`NIK ${NIK}`), 'NIK 3171********0001');
assert.strictEqual(mask(`CPF ${CPF}`, { countries: ['br'] }), 'CPF 111.***.***-35');
assert.strictEqual(mask(`PESEL ${PESEL}`, { countries: ['pl'] }), 'PESEL 44******359');
assert.strictEqual(mask(`Aadhaar ${AADHAAR}`, { countries: ['in'] }), 'Aadhaar XXXX XXXX 0124');
assert.strictEqual(mask('email budi.santoso@example.co.id'), 'email bu**********@example.co.id');

// --- styles
assert.strictEqual(mask(`NIK ${NIK}`, { style: 'full' }), 'NIK [id]');
assert.match(mask(`NIK ${NIK}`, { style: 'hash' }), /^NIK <id:[0-9a-f]+>$/);
assert.strictEqual(mask(`NIK ${NIK}`, { style: 'hash' }), mask(`NIK ${NIK}`, { style: 'hash' })); // stable

// --- country + kind filters
assert.deepStrictEqual(find(`NIK ${NIK} CPF ${CPF}`, { countries: ['br'] }).map((x) => x.kind), ['phone', 'br']);
assert.strictEqual(mask(`NIK ${NIK}`, { kinds: ['email'] }), `NIK ${NIK}`);

// --- 11-digit CPF and PESEL overlap (unformatted): caller order decides
assert.strictEqual(find('11144477735', { countries: ['br', 'pl'] })[0].kind, 'br');
assert.strictEqual(find('11144477735', { countries: ['pl', 'br'] })[0].kind, 'pl');
// formatted CPF can only be Brazil: dots and dash rule Poland out
assert.strictEqual(find(CPF, { countries: ['pl', 'br'] })[0].kind, 'br');

// --- findings are ordered and never overlap
const found = find(`a ${CPF} b ${NIK} c ${AADHAAR} d x@y.co`, { countries: ['br', 'id', 'in'] });
assert.deepStrictEqual(found.map((x) => x.kind), ['br', 'id', 'in', 'email']);
assert.ok(found.every((x, i) => i === 0 || x.start >= found[i - 1].end));

// --- objects, nesting, cycles
const cyclic = { nik: NIK, nested: { cpf: CPF }, list: [`x ${NIK}`] };
cyclic.self = cyclic;
const redacted = maskObject(cyclic);
assert.strictEqual(redacted.nik, '3171********0001');
assert.strictEqual(redacted.nested.cpf, '111.***.***-35');
assert.strictEqual(redacted.list[0], 'x 3171********0001');
assert.strictEqual(redacted.self, '[cycle]');

// --- guards
assert.throws(() => mask(123), TypeError);
assert.throws(() => find(null), TypeError);
assert.strictEqual(mask('nothing here'), 'nothing here');

console.log('ok — 30 assertion');
