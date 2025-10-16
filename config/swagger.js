const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'API de Noticias',
    version: '1.0.0',
    description: 'Documentación interactiva de la API para el sistema de gestión de noticias. Aquí puedes probar todos los endpoints.',
    contact: {
      name: 'Tu Nombre',
      email: 'tu.email@example.com'
    }
  },
  servers: [
    {
      url: 'http://localhost:3000/api',
      description: 'Servidor de Desarrollo'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token de acceso JWT. Ejemplo: "Bearer {token}"'
      }
    },
    schemas: {
      ErrorAuth: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            example: 'Error de autenticación'
          },
          details: {
            type: 'array',
            items: {
              type: 'string'
            },
            example: ['Token inválido o expirado.']
          }
        }
      },
      ErrorValidation: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Error de validación' }
        }
      }
    }
  }
};

const options = {
  swaggerDefinition,
  // Rutas a los archivos que contienen las anotaciones de OpenAPI
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;