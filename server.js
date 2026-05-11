'use strict';

const express = require('express');

const app = express();
app.use(express.json());

// GET /webhook — Meta verifica el endpoint al registrarlo en el panel
app.get('/webhook', (req, res) => {
  const mode      = req.query['hub.mode'];
  const token     = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('[Webhook] Verificación de Meta exitosa');
    return res.status(200).send(challenge);
  }

  console.warn('[Webhook] Verificación fallida — token incorrecto');
  res.sendStatus(403);
});

// POST /webhook — Meta envía aquí los mensajes y eventos entrantes
app.post('/webhook', (req, res) => {
  const body = req.body;

  if (body.object !== 'whatsapp_business_account') {
    return res.sendStatus(404);
  }

  const messages = body.entry?.[0]?.changes?.[0]?.value?.messages;

  if (messages?.length) {
    const msg = messages[0];
    const from = msg.from;
    const text = msg.text?.body || '';
    console.log(`[Webhook] Mensaje entrante de ${from}: ${text}`);
    // Aquí puedes agregar respuestas automáticas a mensajes entrantes si lo necesitas
  }

  // Siempre responder 200 para que Meta no reintente el envío
  res.sendStatus(200);
});

module.exports = app;
