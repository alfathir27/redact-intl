'use strict';
// log4js layout: render a log event as text with identifiers masked.
//
//   const log4js = require('log4js');
//   log4js.configure({ appenders: { out: { type: 'stdout',
//     layout: { type: require('@alfathir27/redact-log4js') } } }, categories: { default: { appenders: ['out'], level: 'info' } } });

const { mask, maskObject } = require('@alfathir27/redact-intl');

// log4js level numbers → names (ALL=0, OFF is Number.MAX_SAFE_INTEGER)
const LEVELS = { 5000: 'TRACE', 10000: 'DEBUG', 20000: 'INFO', 30000: 'WARN', 40000: 'ERROR', 50000: 'FATAL' };

function redactLayout(options) {
  const opts = options || {};
  const style = opts.style || 'partial';
  const withCategory = opts.category !== false;

  return function layout(logEvent) {
    const data = (logEvent && logEvent.data) || [];
    const rendered = data.map((item) => {
      if (typeof item === 'string') {
        try { return mask(item, { style }); } catch (err) { return item; }
      }
      if (item instanceof Error) {
        const message = typeof item.message === 'string' ? item.message : String(item);
        try { return `${item.name}: ${mask(message, { style })}`; } catch (err) { return `${item.name}: ${message}`; }
      }
      if (item && typeof item === 'object') {
        try { return JSON.stringify(maskObject(item, { style })); } catch (err) { return String(item); }
      }
      return String(item);
    });

    const level = LEVELS[logEvent.level] || String(logEvent.level);
    const time = new Date(logEvent.startTime || Date.now()).toISOString();
    const category = withCategory && logEvent.categoryName ? `${logEvent.categoryName} - ` : '';
    return `[${time}] [${level}] ${category}${rendered.join(' ')}`;
  };
}

module.exports = redactLayout;
module.exports.default = redactLayout;