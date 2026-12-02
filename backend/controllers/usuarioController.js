import mongoose from 'mongoose';
import usuarioService from '../services/usuarioService.js';

const ROLES_VALIDOS = ['user', 'admin'];

class UsuarioController {
    async getMe(req, res) {
        try {
            const usuario = await usuarioService.obtenerPorId(req.user.id);

            if (!usuario) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: usuario
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener el perfil del usuario'
            });
        }
    }

    async updateMe(req, res) {
        try {
            const { nombre, email, ciudad } = req.body;

            if (!nombre || !email || !ciudad) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (nombre, email y ciudad)'
                });
            }

            const usuario = await usuarioService.actualizarPerfil(req.user.id, {
                nombre,
                email,
                ciudad
            });

            if (!usuario) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: usuario
            });
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errores = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    message: 'Error de validación',
                    errors: errores
                });
            }
            if (error.code === 11000) {
                return res.status(400).json({
                    message: 'Ya existe un usuario registrado con ese email'
                });
            }
            res.status(500).json({
                message: 'Error al actualizar el perfil'
            });
        }
    }

    async getAll(req, res) {
        try {
            const usuarios = await usuarioService.obtenerTodos();

            res.status(200).json({
                message: 'success',
                data: usuarios
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener los usuarios'
            });
        }
    }

    async getById(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de usuario no es válido'
                });
            }

            const usuario = await usuarioService.obtenerPorId(id);

            if (!usuario) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: usuario
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener el usuario'
            });
        }
    }

    async create(req, res) {
        try {
            const { nombre, email, ciudad, password, role } = req.body;

            if (!nombre || !email || !ciudad || !password) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (nombre, email, ciudad y password)'
                });
            }

            if (typeof password !== 'string' || password.trim().length < 6) {
                return res.status(400).json({
                    message: 'La contraseña debe tener al menos 6 caracteres'
                });
            }

            if (role && !ROLES_VALIDOS.includes(role)) {
                return res.status(400).json({
                    message: 'El rol debe ser user o admin'
                });
            }

            const usuario = await usuarioService.crearPorAdmin({
                nombre,
                email,
                ciudad,
                password,
                role
            });

            res.status(201).json({
                message: 'success',
                data: usuario
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            if (error.name === 'ValidationError') {
                const errores = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    message: 'Error de validación',
                    errors: errores
                });
            }
            if (error.code === 11000) {
                return res.status(400).json({
                    message: 'Ya existe un usuario registrado con ese email'
                });
            }
            res.status(500).json({
                message: 'Error al crear el usuario'
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de usuario no es válido'
                });
            }

            const { nombre, email, ciudad, role } = req.body;

            if (!nombre || !email || !ciudad) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (nombre, email y ciudad)'
                });
            }

            if (role !== undefined && !ROLES_VALIDOS.includes(role)) {
                return res.status(400).json({
                    message: 'El rol debe ser user o admin'
                });
            }

            const usuario = await usuarioService.actualizarPorAdmin(id, {
                nombre,
                email,
                ciudad,
                role
            });

            if (!usuario) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: usuario
            });
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errores = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    message: 'Error de validación',
                    errors: errores
                });
            }
            if (error.code === 11000) {
                return res.status(400).json({
                    message: 'Ya existe un usuario registrado con ese email'
                });
            }
            res.status(500).json({
                message: 'Error al actualizar el usuario'
            });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de usuario no es válido'
                });
            }

            if (req.user.id === id) {
                return res.status(400).json({
                    message: 'No podés eliminar tu propio usuario administrador'
                });
            }

            const usuario = await usuarioService.eliminar(id);

            if (!usuario) {
                return res.status(404).json({
                    message: 'Usuario no encontrado'
                });
            }

            res.status(200).json({
                message: 'Usuario eliminado correctamente'
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al eliminar el usuario'
            });
        }
    }
}

export default UsuarioController;
