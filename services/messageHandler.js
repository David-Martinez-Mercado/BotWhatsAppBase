'use strict';


// Promesas de respuesta del bot


const logger         = require('../utils/logger');
const { randomDelay, normalizeText, formatContact } = require('../utils/helpers');


// ──────────────────────────────────────────────
const RESPONSE_RULES = [
  {
    keywords: ['hola', 'holi', 'buenos dias', 'buenas tardes', 'buenas noches', 'hey', 'buenas'],
    reply: '¡Hola! 👋 ¿En qué te puedo ayudar hoy?',
  },
  {
    keywords: ['precio', 'precios', 'costo', 'costos', 'cuanto cuesta', 'cuanto vale', 'valor'],
    reply: 'Te compartimos los precios en un momento 😊 Por favor espera.',
  },
  {
    keywords: ['gracias', 'muchas gracias', 'thank you', 'thanks'],
    reply: '¡Con gusto! 😊 Si necesitas algo más, aquí estoy.',
  },
  {
    keywords: ['adios', 'bye', 'hasta luego', 'chao', 'nos vemos'],
    reply: '¡Hasta luego! 👋 Que tengas un excelente día.',
  },
  {
    keywords: ['ayuda', 'help', 'soporte', 'informacion', 'info'],
    reply: 'Claro, con gusto te ayudo. ¿Cuál es tu consulta? 🤝',
  },
];


const DEFAULT_REPLY = null; 



function findReply(messageBody) {
  const normalized = normalizeText(messageBody);

  for (const rule of RESPONSE_RULES) {
  
    const matched = rule.keywords.some((kw) => normalized.includes(kw));
    if (matched) {
      return rule.reply;
    }
  }

  return DEFAULT_REPLY;
}

async function handleMessage(message) {

  if (message.fromMe) {
    logger.debug('Mensaje propio ignorado.');
    return;
  }


  if (message.from.endsWith('@g.us')) {
    logger.debug(`Mensaje de grupo ignorado: ${message.from}`);
    return;
  }

  const contact = formatContact(message.from);
  const body    = message.body || '';

  // Log de mensaje recibido
  logger.incoming(contact, body);

  // Busca respuesta en la tabla
  const reply = findReply(body);

  if (!reply) {
    logger.debug(`Sin respuesta configurada para: "${body}"`);
    return;
  }

  // Simula delay humano antes de responder
  const waited = await randomDelay();
  logger.debug(`Delay aplicado: ${waited}ms`);

  // Envía la respuesta
  await message.reply(reply);
  logger.outgoing(contact, reply);
}

module.exports = { handleMessage };
