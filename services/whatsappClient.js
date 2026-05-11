'use strict';


//  whatsappClient.js — Configuración del cliente WhatsApp
//  Maneja: QR, sesión persistente, eventos y reconexión


const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode                = require('qrcode-terminal');
const logger                = require('../utils/logger');
const { handleMessage }     = require('./messageHandler');


const client = new Client({
  authStrategy: new LocalAuth({
    clientId: 'bot-session', 
  }),
  puppeteer: {
    headless: true,            // navegador en segundo plano (sin ventana)
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu',
    ],
  },
});


client.on('qr', (qr) => {
  logger.divider('Escanea el QR con tu WhatsApp');
 
  qrcode.generate(qr, { small: true });
  logger.info('Abre WhatsApp → Menú → Dispositivos vinculados → Vincular dispositivo');
});


client.on('loading_screen', (percent, message) => {
  logger.info(`Cargando WhatsApp Web... ${percent}% — ${message}`);
});


client.on('authenticated', () => {
  logger.success('Sesión autenticada correctamente.');
});


client.on('auth_failure', (msg) => {
  logger.error(`Fallo de autenticación: ${msg}`);
  logger.warn('Elimina la carpeta .wwebjs_auth/ y reinicia para volver a escanear el QR.');
});


client.on('ready', () => {
  logger.divider(`${process.env.BOT_NAME || 'Bot'} conectado y listo`);
  logger.success('El bot está escuchando mensajes entrantes...');
  logger.info('Presiona Ctrl+C para detenerlo de forma segura.');
});


client.on('message_create', async (message) => {
  try {
    await handleMessage(message);
  } catch (err) {
    logger.error(`Error al procesar mensaje: ${err.message}`);
  }
});


client.on('disconnected', (reason) => {
  logger.warn(`Cliente desconectado: ${reason}`);
  logger.info('Intentando reconectar en 5 segundos...');

  setTimeout(() => {
    logger.info('Reiniciando cliente...');
    client.initialize().catch((err) => {
      logger.error(`Error al reiniciar: ${err.message}`);
    });
  }, 5000);
});

module.exports = client;
