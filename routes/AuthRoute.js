const express = require('express');
const { login, register, getProfile, updateProfile, refreshToken, logout } = require('../controllers/AuthController');
const { validatorLogin, validatorRegister } = require('../validators/AuthValidator');
const { handleValidationErrors } = require('../middlewares/validationHandler');
const { authenticateToken } = require('../middlewares/authMiddleware');

const api = express.Router();

api.post('/auth/login', [...validatorLogin, handleValidationErrors], login);
api.post('/auth/register', [...validatorRegister, handleValidationErrors], register);

// Rutas para que el usuario gestione su propio perfil
api.get('/auth/me', [authenticateToken], getProfile);
api.put('/auth/me', [authenticateToken], updateProfile);

api.post('/auth/refresh-token', refreshToken);
api.post('/auth/logout', [authenticateToken], logout);

module.exports = api;