'use strict';

const cron = require('node-cron');
const supabase = require('./supabase');
const { sendTextMessage } = require('./metaApi');

// Accesores de variables de entorno para que reflejen cambios en caliente
const cfg = {
  table:    () => process.env.DB_TABLE_CITAS          || 'citas',
  colId:    () => process.env.DB_COL_ID               || 'id',
  colPhone: () => process.env.DB_COL_TELEFONO         || 'telefono_cliente',
  colDt:    () => process.env.DB_COL_FECHA_HORA       || 'fecha_hora',
  colSvc:   () => process.env.DB_COL_SERVICIO         || 'servicio',
  colPrice: () => process.env.DB_COL_PRECIO           || 'precio_final',
  colState: () => process.env.DB_COL_ESTADO           || 'estado',
  stateVal: () => process.env.DB_VAL_ESTADO_ACTIVO    || '',
  colR24:   () => process.env.DB_COL_RECORDATORIO_24H || 'recordatorio_24h_enviado',
  colR2:    () => process.env.DB_COL_RECORDATORIO_2H  || 'recordatorio_2h_enviado',
};

// ──────────────────────────────────────────────
//  Construcción del mensaje
// ──────────────────────────────────────────────
function buildMessage(cita, hoursLabel) {
  const dt = new Date(cita[cfg.colDt()]);

  const fecha = dt.toLocaleDateString('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Mexico_City',
  });

  const hora = dt.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'America/Mexico_City',
  });

  const servicio = cita[cfg.colSvc()] || 'Sin especificar';
  const precio   = parseFloat(cita[cfg.colPrice()] || 0).toFixed(2);
  const salon    = process.env.SALON_NAME || 'la estética';

  const intro = hoursLabel === process.env.REMINDER_HOURS_1
    ? `Tu cita es mañana`
    : `Tu cita es en ${hoursLabel} horas`;

  return (
    `¡Hola! 👋 Te recordamos tu cita en *${salon}*\n\n` +
    `📅 ${fecha}\n` +
    `⏰ *${hora}*\n\n` +
    `✂️ Servicio: ${servicio}\n` +
    `💰 Costo total: $${precio} MXN\n\n` +
    `${intro}. ¡Te esperamos! 💅`
  );
}

// ──────────────────────────────────────────────
//  Consulta y envío de recordatorios
// ──────────────────────────────────────────────
async function checkReminders(hoursEnvKey, sentColFn, label) {
  const hours     = parseFloat(process.env[hoursEnvKey] || 24);
  const windowMs  = parseInt(process.env.REMINDER_WINDOW_MINUTES || 30) * 60 * 1000;
  const now       = Date.now();
  const targetMs  = now + hours * 3600 * 1000;

  const windowStart = new Date(targetMs - windowMs).toISOString();
  const windowEnd   = new Date(targetMs + windowMs).toISOString();
  const sentCol     = sentColFn();

  // Construir query base
  let query = supabase
    .from(cfg.table())
    .select('*')
    .or(`${sentCol}.eq.false,${sentCol}.is.null`)
    .gte(cfg.colDt(), windowStart)
    .lte(cfg.colDt(), windowEnd);

  // Filtrar por estado si está configurado
  if (cfg.stateVal()) {
    query = query.eq(cfg.colState(), cfg.stateVal());
  }

  const { data, error } = await query;

  if (error) {
    console.error(`[Reminder ${label}h] Error en Supabase:`, error.message);
    return;
  }

  if (!data || data.length === 0) {
    console.log(`[Reminder ${label}h] Sin citas pendientes en esta ventana`);
    return;
  }

  console.log(`[Reminder ${label}h] ${data.length} cita(s) por notificar`);

  for (const cita of data) {
    const phone = cita[cfg.colPhone()];
    const id    = cita[cfg.colId()];

    if (!phone) {
      console.warn(`[Reminder ${label}h] Cita sin teléfono (id: ${id}), omitiendo`);
      continue;
    }

    try {
      const mensaje = buildMessage(cita, String(hours));
      await sendTextMessage(phone, mensaje);
      console.log(`[Reminder ${label}h] ✓ Enviado a ${phone} (cita id: ${id})`);

      // Marcar como enviado para no reenviar en la próxima revisión
      const { error: updateErr } = await supabase
        .from(cfg.table())
        .update({ [sentCol]: true })
        .eq(cfg.colId(), id);

      if (updateErr) {
        console.error(`[Reminder ${label}h] No se pudo marcar como enviado (id: ${id}):`, updateErr.message);
      }
    } catch (err) {
      console.error(`[Reminder ${label}h] Error enviando a ${phone}:`, err.response?.data || err.message);
    }
  }
}

async function runAllChecks() {
  await checkReminders('REMINDER_HOURS_1', cfg.colR24, process.env.REMINDER_HOURS_1 || '24');
  await checkReminders('REMINDER_HOURS_2', cfg.colR2,  process.env.REMINDER_HOURS_2 || '2');
}

// ──────────────────────────────────────────────
//  Control del cron job
// ──────────────────────────────────────────────
let task = null;

function start() {
  const schedule = process.env.CRON_SCHEDULE || '*/10 * * * *';

  if (!cron.validate(schedule)) {
    throw new Error(`CRON_SCHEDULE inválido: "${schedule}"`);
  }

  task = cron.schedule(schedule, () => {
    const ts = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });
    console.log(`[Cron] Revisando citas... ${ts}`);
    runAllChecks().catch(err => console.error('[Cron] Error inesperado:', err.message));
  });

  console.log(`[Cron] Iniciado | schedule: "${schedule}" | ventana: ±${process.env.REMINDER_WINDOW_MINUTES || 30} min`);

  // Ejecutar una verificación inmediata al arrancar
  runAllChecks().catch(err => console.error('[Cron] Error en verificación inicial:', err.message));
}

function stop() {
  if (task) {
    task.stop();
    console.log('[Cron] Detenido');
  }
}

module.exports = { start, stop };
