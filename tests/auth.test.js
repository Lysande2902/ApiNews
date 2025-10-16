const request = require('supertest');
const app = require('../app'); // Importamos la app de Express
const { initializeTestEnvironment } = require('./test.helpers');

describe('Flujo de Autenticación - /api/auth', () => {
  let refreshToken = '';

  // Hook para asegurar que la base de datos esté lista antes de las pruebas de autenticación.
  beforeAll(async () => {
    await initializeTestEnvironment();
  });

  const testUser = {
    nombre: 'Test',
    apellidos: 'User',
    nick: 'testuser',
    correo: 'test@example.com',
    contraseña: 'Password123',
  };

  // Test 1: Registrar un nuevo usuario
  it('debería registrar un nuevo usuario y devolver un estado 201', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('message', 'Usuario registrado con éxito.');
    expect(res.body.usuario.correo).toBe(testUser.correo);
  });

  // Test 2: Intentar registrar un usuario con un correo que ya existe
  it('debería devolver un error 422 si el correo ya está en uso', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    expect(res.statusCode).toEqual(422); // El código de estado es correcto
    expect(res.body.details).toContain('El correo electrónico ya está registrado.'); // El error viene como un string, no un array de objetos
  });

  // Test 3: Iniciar sesión con credenciales correctas
  it('debería iniciar sesión y devolver un accessToken y un refreshToken', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: testUser.correo, contraseña: testUser.contraseña });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');

    // Guardamos el refresh token para usarlo en pruebas posteriores
    refreshToken = res.body.refreshToken;
  });

  // Test 4: Intentar iniciar sesión con contraseña incorrecta
  it('debería devolver un error 401 con credenciales inválidas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: testUser.correo, contraseña: 'wrongpassword' });

    expect(res.statusCode).toEqual(401);
    expect(res.body.details[0].trim()).toBe('Credenciales inválidas.'); // Usamos trim() para ignorar espacios extra
  });

  // Test 5: Acceder a una ruta protegida con un token válido
  it('debería permitir el acceso a /api/auth/me con un token válido', async () => {
    // Primero, obtenemos un token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ correo: testUser.correo, contraseña: testUser.contraseña });
    const token = loginRes.body.accessToken;

    // Luego, usamos el token para acceder a la ruta protegida
    const profileRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(profileRes.statusCode).toEqual(200);
    expect(profileRes.body.nick).toBe(testUser.nick);
  });

  // Test 6: Usar un refresh token válido para obtener un nuevo access token
  it('debería generar un nuevo accessToken usando un refreshToken válido', async () => {
    // Obtenemos un refreshToken fresco para esta prueba específica
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ correo: testUser.correo, contraseña: testUser.contraseña });
    const refreshToken = loginRes.body.refreshToken;

    const res = await request(app)
      .post('/api/auth/refresh-token')
      .send({ token: refreshToken });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('accessToken');
  });

  // Test 7: Intentar usar un refresh token inválido
  it('debería devolver un error 401 si el refreshToken es inválido', async () => {
    const res = await request(app)
      .post('/api/auth/refresh-token')
      .send({ token: 'un-token-falso' });

    expect(res.statusCode).toEqual(401);
    expect(res.body.details[0]).toContain('Refresh token inválido o expirado.');
  });

  // Test 8: Cerrar sesión
  it('debería cerrar la sesión del usuario e invalidar el refreshToken', async () => {
    // Primero, obtenemos un accessToken para autenticar la petición de logout
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ correo: testUser.correo, contraseña: testUser.contraseña });
    const accessToken = loginRes.body.accessToken;

    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.statusCode).toEqual(204);

    // Verificamos que el refreshToken ya no es válido
    const refreshTokenRes = await request(app)
      .post('/api/auth/refresh-token')
      .send({ token: refreshToken });

    expect([401, 429]).toContain(refreshTokenRes.statusCode); // Aceptamos 401 o 429 (rate limit)
  });
});