import authService from '../services/authService.js';

class AuthController {
    async register(req, res) {
        try {
            const { nombre, email, ciudad, password } = req.body;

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

            const usuario = await authService.registrar({
                nombre,
                email,
                ciudad,
                password
            });

            res.status(201).json({
                message: 'Usuario registrado correctamente',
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
                message: 'Error al registrar el usuario'
            });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (email y password)'
                });
            }

            const { token, usuario } = await authService.login({ email, password });

            res.status(200).json({
                message: 'Inicio de sesión exitoso',
                token,
                data: usuario
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al iniciar sesión'
            });
        }
    }
}

export default AuthController;
