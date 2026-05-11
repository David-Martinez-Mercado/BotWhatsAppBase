'use strict';

require('dotenv').config();

const app = require('./server');
const reminderJob = require('./services/reminderJob');

const PORT = process.env.PORT || 3000;
const SALON = process.env.SALON_NAME || 'Bot';

app.listen(PORT, () => {
  console.log(`[${SALON}] Servidor iniciado en el puerto ${PORT}`);
  console.log(`[${SALON}] Webhook disponible en: POST /webhook`);
  console.log(`[${SALON}] Recordatorio 1: ${process.env.REMINDER_HOURS_1}h antes`);
  console.log(`[${SALON}] Recordatorio 2: ${process.env.REMINDER_HOURS_2}h antes`);
});

reminderJob.start();

process.on('SIGINT', () => {
  console.log(`\n[${SALON}] Deteniendo el bot...`);
  reminderJob.stop();
  process.exit(0);
});

process.on('unhandledRejection', (reason) => {
  console.error('[Error] Promesa rechazada:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Error] Excepción no capturada:', err.message);
});
