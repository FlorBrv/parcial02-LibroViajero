import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import Usuario from '../models/Usuario.js';

dotenv.config();

const crearError = (message, status) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

class AuthService {
    async registrar({ nombre, email, ciudad, password }) {
        const emailNormalizado = email.trim().toLowerCase();

        const existe = await Usuario.findOne({ email: emailNormalizado });
        if (existe) {
            throw crearError('Ya existe un usuario registrado con ese email', 400);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // El registro público siempre asigna el rol 'user' (no acepta 'admin' desde el frontend)
        const nuevoUsuario = await Usuario.create({
            nombre,
            email: emailNormalizado,
            ciudad,
            password: hashedPassword,
            role: 'user'
        });

        return {
            _id: nuevoUsuario._id,
            nombre: nuevoUsuario.nombre,
            email: nuevoUsuario.email,
            ciudad: nuevoUsuario.ciudad,
            role: nuevoUsuario.role,
            fechaRegistro: nuevoUsuario.fechaRegistro
        };
    }

    async login({ email, password }) {
        const emailNormalizado = email.trim().toLowerCase();

        const usuario = await Usuario.findOne({ email: emailNormalizado });
        if (!usuario) {
            throw crearError('Credenciales inválidas', 401);
        }

        // Resguardo para usuarios heredados del Parcial 1 que aún no tienen contraseña
        if (!usuario.password) {
            throw crearError(
                'Este usuario no tiene contraseña configurada. Registrate con otro email o consultá con un administrador',
                401
            );
        }

        const esValida = await bcrypt.compare(password, usuario.password);
        if (!esValida) {
            throw crearError('Credenciales inválidas', 401);
        }

        const secretKey = process.env.SECRET_KEY;
        if (!secretKey) {
            throw crearError('Falta configurar SECRET_KEY en el servidor', 500);
        }

        const payload = {
            id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            role: usuario.role
        };

        const token = jwt.sign(payload, secretKey, { expiresIn: '1h' });

        return {
            token,
            usuario: {
                _id: usuario._id,
                nombre: usuario.nombre,
                email: usuario.email,
                ciudad: usuario.ciudad,
                role: usuario.role,
                fechaRegistro: usuario.fechaRegistro
            }
        };
    }
}

export default new AuthService();
