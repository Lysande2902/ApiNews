const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { AuthError, NotFoundError } = require('./customErrors');

const login = async (req, res, next) => {
  const { User, Profile } = require('../config/config.db');
  try {
    const { correo, contraseña } = req.body;

    const usuario = await User.findOne({
      where: { correo },
      include: [{ model: Profile, as: 'perfil', attributes: ['id', 'nombre'] }]
    });

    if (!usuario) {
      throw new AuthError('Credenciales inválidas.');
    }

    const isMatch = await bcrypt.compare(contraseña, usuario.contraseña);

    if (!isMatch) {
      throw new AuthError('Credenciales inválidas.');
    }

    const payload = {
      usuario: {
        id: usuario.id,
        nick: usuario.nick,
        perfil: usuario.perfil.nombre
      }
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: usuario.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    usuario.refresh_token = refreshToken;
    await usuario.save();

    res.status(200).json({
      message: "Login con éxito",
      accessToken,
      refreshToken
    });

  } catch (err) {
    next(err);
  }
};

const register = async (req, res, next) => {
  const { User } = require('../config/config.db');
  try {
    req.body.perfil_id = 2;
    req.body.activo = true;

    const newEntitie = await User.create(req.body);
    res.status(201).json({ message: 'Usuario registrado con éxito.', usuario: newEntitie });
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  const { User, Profile } = require('../config/config.db');
  try {
    const userId = req.user.id;
    const usuario = await User.findByPk(userId, {
      attributes: { exclude: ['contraseña', 'activo'] },
      include: [{ model: Profile, as: 'perfil', attributes: ['id', 'nombre'] }]
    });

    if (!usuario) {
      throw new NotFoundError('Usuario no encontrado.');
    }

    res.json(usuario);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  const { User } = require('../config/config.db');
  try {
    const userId = req.user.id;
    const usuario = await User.findByPk(userId, { rejectOnEmpty: new NotFoundError('Usuario no encontrado') });

    const { nombre, apellidos, nick } = req.body;
    await usuario.update({ nombre, apellidos, nick });

    res.json(usuario);
  } catch (err) {
    next(err);
  }
};

const refreshToken = async (req, res, next) => {
  const { User } = require('../config/config.db');
  try {
    const { token } = req.body;
    if (!token) {
      throw new AuthError('Refresh token no proporcionado.', 400);
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const usuario = await User.findOne({ where: { id: decoded.id, refresh_token: token } });
    if (!usuario) {
      throw new AuthError('Refresh token inválido o revocado.');
    }

    const payload = {
      usuario: {
        id: usuario.id,
        nick: usuario.nick,
        perfil: (await usuario.getPerfil()).nombre
      }
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });

    res.json({ accessToken });

  } catch (err) {
    next(new AuthError('Refresh token inválido o expirado.'));
  }
};

const logout = async (req, res, next) => {
  const { User } = require('../config/config.db');
  try {
    const userId = req.user.id;
    const usuario = await User.findByPk(userId);

    if (usuario) {
      usuario.refresh_token = null;
      await usuario.save();
    }

    res.status(204).send();
  }
  catch (err) {
    next(err);
  }
};

module.exports = { login, register, getProfile, updateProfile, refreshToken, logout };