'use strict';


require('dotenv').config();

const logger = require('./utils/logger');
const client = require('./services/whatsappClient');


logger.divider(`WhatsApp Bot — ${process.env.BOT_NAME || 'Bot'}`);
logger.info('Iniciando cliente de WhatsApp...');
logger.info('La primera vez tardará unos segundos en mostrar el QR.');


client.initialize().catch((err) => {
  logger.error(`Error fatal al inicializar: ${err.message}`);
  process.exit(1);
});


process.on('SIGINT', async () => {
  logger.divider('Deteniendo el bot...');
  try {
    await client.destroy();
    logger.success('Cliente cerrado correctamente. ¡Hasta pronto!');
  } catch (err) {
    logger.error(`Error al cerrar el cliente: ${err.message}`);
  }
  process.exit(0);
});


process.on('unhandledRejection', (reason) => {
  logger.error(`Promesa rechazada no manejada: ${reason}`);
});

process.on('uncaughtException', (err) => {
  logger.error(`Excepción no capturada: ${err.message}`);
});
