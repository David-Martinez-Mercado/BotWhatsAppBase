'use strict';

// ──────────────────────────────────────────────
//  logger.js — Utilidad de logs con color en consola
//  Usa códigos ANSI directamente (sin dependencias extra)
// ──────────────────────────────────────────────

const COLORS = {
  reset:   '\x1b[0m',
  bold:    '\x1b[1m',
  dim:     '\x1b[2m',
  green:   '\x1b[32m',
  yellow:  '\x1b[33m',
  cyan:    '\x1b[36m',
  red:     '\x1b[31m',
  magenta: '\x1b[35m',
  white:   '\x1b[37m',
  gray:    '\x1b[90m',
};

// Devuelve la hora actual en formato HH:MM:SS
function timestamp() {
  return new Date().toLocaleTimeString('es-MX', { hour12: false });
}

// Formatea una línea de log con color y nivel
function buildLine(levelLabel, color, message) {
  const time = `${COLORS.gray}[${timestamp()}]${COLORS.reset}`;
  const level = `${color}${COLORS.bold}${levelLabel}${COLORS.reset}`;
  return `${time} ${level} ${message}`;
}

const logger = {
  // Información general — cyan
  info(message) {
    console.log(buildLine(' INFO ', COLORS.cyan, message));
  },

  // Acción exitosa — verde
  success(message) {
    console.log(buildLine('  OK  ', COLORS.green, message));
  },

  // Advertencia — amarillo
  warn(message) {
    console.log(buildLine(' WARN ', COLORS.yellow, message));
  },

  // Error — rojo
  error(message) {
    console.log(buildLine(' ERR  ', COLORS.red, message));
  },

  // Mensaje recibido — magenta
  incoming(from, body) {
    const sender = `${COLORS.magenta}${from}${COLORS.reset}`;
    const text   = `${COLORS.white}"${body}"${COLORS.reset}`;
    console.log(buildLine('  IN  ', COLORS.magenta, `${sender} → ${text}`));
  },

  // Mensaje enviado — verde
  outgoing(to, body) {
    const recipient = `${COLORS.green}${to}${COLORS.reset}`;
    const text      = `${COLORS.white}"${body}"${COLORS.reset}`;
    console.log(buildLine(' OUT  ', COLORS.green, `${recipient} ← ${text}`));
  },

  // Debug (solo si DEBUG=true en .env)
  debug(message) {
    if (process.env.DEBUG === 'true') {
      console.log(buildLine(' DBG  ', COLORS.dim, message));
    }
  },

  // Separador visual para secciones importantes
  divider(title = '') {
    const line = '─'.repeat(50);
    if (title) {
      console.log(`\n${COLORS.cyan}${line}${COLORS.reset}`);
      console.log(`${COLORS.bold}  ${title}${COLORS.reset}`);
      console.log(`${COLORS.cyan}${line}${COLORS.reset}\n`);
    } else {
      console.log(`${COLORS.gray}${line}${COLORS.reset}`);
    }
  },
};

module.exports = logger;
