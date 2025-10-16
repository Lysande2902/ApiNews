const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const morgan = require('morgan');
const logger = require('./config/logger');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// --- Middlewares de Seguridad Esenciales ---

// 1. Helmet: Ayuda a asegurar la app estableciendo varias cabeceras HTTP.
app.use(helmet());

// 2. CORS: Configuración para permitir solo orígenes específicos en producción.
const whiteList = ['http://localhost:3001', 'https://mi-frontend.com']; // Añade aquí los dominios de tu frontend
const corsOptions = {
  origin: (origin, callback) => {
    // En desarrollo, permite peticiones sin origen (ej. Postman)
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    // En producción, solo permite orígenes de la whitelist
    if (whiteList.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Acceso denegado por política de CORS'));
    }
  }
};
app.use(cors(corsOptions));

// Stream para que morgan use Winston para los logs de HTTP
const stream = { write: (message) => logger.http(message.trim()) };
app.use(morgan('dev', { stream }));
app.use(express.json({ limit: '50mb' }));

// Importar rutas
const profile_routes = require('./routes/ProfileRoute');
const state_routes = require('./routes/StateRoute');
const category_routes = require('./routes/CategoryRoute');
const new_routes = require('./routes/NewRoute');
const user_routes = require('./routes/UserRoute');
const auth_routes = require('./routes/AuthRoute');

// 3. Rate Limiter: Protege contra ataques de fuerza bruta.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Limita cada IP a 10 peticiones de login/refresh por ventana de 15 minutos
  message: 'Demasiados intentos de autenticación desde esta IP, por favor intente de nuevo después de 15 minutos',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/refresh-token', authLimiter);

// Ruta para la documentación de Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Usarlas todas bajo el prefijo /api
app.use('/api', profile_routes, state_routes, category_routes, new_routes, user_routes, auth_routes);

// Middleware de manejo de errores (debe ser el último)
const errorHandler = require('./controllers/errorHandler');
app.use(errorHandler);

module.exports = app;