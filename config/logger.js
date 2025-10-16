const winston = require('winston');

const { combine, timestamp, json, colorize, align, printf } = winston.format;

// Formato para la consola en desarrollo, con colores y más legible
const developmentFormat = combine(
  colorize(),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  align(),
  printf((info) => `[${info.timestamp}] ${info.level}: ${info.message}`)
);

// Formato para producción, en JSON para ser procesado por máquinas
const productionFormat = combine(
  timestamp(),
  json()
);

const logger = winston.createLogger({
  // Si estamos en producción, el nivel es 'info', si no, es 'debug' para ver todo.
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  
  // Usamos el formato correspondiente al entorno
  format: process.env.NODE_ENV === 'production' ? productionFormat : developmentFormat,
  
  transports: [
    // Siempre mostraremos los logs en la consola
    new winston.transports.Console(),

    // En producción, también guardaremos los errores en un archivo
    ...(process.env.NODE_ENV === 'production' ? [
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
      }),
    ] : [])
  ],
});

module.exports = logger;