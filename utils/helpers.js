'use strict';

// ──────────────────────────────────────────────
//  helpers.js — Funciones de utilidad general
// ──────────────────────────────────────────────

/**
 * Espera un tiempo aleatorio entre min y max milisegundos.
 * Simula el tiempo que tarda un humano en escribir antes de responder,
 * lo que reduce el riesgo de detección como bot por WhatsApp.
 *
 * @param {number} min - Milisegundos mínimos (default: valor de .env o 2000)
 * @param {number} max - Milisegundos máximos (default: valor de .env o 6000)
 * @returns {Promise<number>} El tiempo real esperado en ms
 */
function randomDelay(
  min = parseInt(process.env.DELAY_MIN, 10) || 2000,
  max = parseInt(process.env.DELAY_MAX, 10) || 6000
) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(() => resolve(ms), ms));
}

/**
 * Normaliza el texto de un mensaje:
 * - Convierte a minúsculas
 * - Elimina tildes y caracteres especiales
 * - Recorta espacios al inicio y al final
 *
 * Útil para comparar palabras clave sin importar cómo las escribió el usuario.
 *
 * @param {string} text
 * @returns {string}
 */
function normalizeText(text) {
  return text
    .toLowerCase()
    .trim()
    .normalize('NFD')                    // separa letras de sus tildes
    .replace(/[̀-ͯ]/g, '')     // elimina los diacríticos (tildes)
    .replace(/[^a-z0-9\s]/g, '');       // deja solo letras, números y espacios
}

/**
 * Formatea un número de WhatsApp para mostrarlo más legible en los logs.
 * Ejemplo: "521234567890@c.us" → "+52 123 456 7890"
 *
 * @param {string} whatsappId - ID completo de WhatsApp (e.g. "521234567890@c.us")
 * @returns {string}
 */
function formatContact(whatsappId) {
  // Extrae solo la parte numérica antes del @
  const number = whatsappId.replace('@c.us', '').replace('@g.us', '[grupo]');
  if (number.includes('[grupo]')) return number;
  return `+${number}`;
}

module.exports = {
  randomDelay,
  normalizeText,
  formatContact,
};
