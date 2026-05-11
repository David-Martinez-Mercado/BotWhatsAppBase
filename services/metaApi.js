'use strict';

const axios = require('axios');

const GRAPH_URL = 'https://graph.facebook.com/v19.0';

/**
 * Envía un mensaje de texto por WhatsApp Cloud API.
 * @param {string} to  Número destino (se normaliza automáticamente)
 * @param {string} body Texto del mensaje (soporta *negritas* _italics_)
 */
async function sendTextMessage(to, body) {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token   = process.env.WHATSAPP_TOKEN;

  if (!phoneId || !token) {
    throw new Error('Faltan WHATSAPP_PHONE_NUMBER_ID o WHATSAPP_TOKEN en el .env');
  }

  const to_normalized = normalizePhone(to);

  const { data } = await axios.post(
    `${GRAPH_URL}/${phoneId}/messages`,
    {
      messaging_product: 'whatsapp',
      to: to_normalized,
      type: 'text',
      text: { body, preview_url: false },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return data;
}

// Elimina todo lo que no sea dígito (espacios, guiones, paréntesis, "+")
function normalizePhone(phone) {
  return String(phone).replace(/\D/g, '');
}

module.exports = { sendTextMessage };
