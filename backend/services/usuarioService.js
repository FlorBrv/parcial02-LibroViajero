import bcrypt from 'bcrypt';
import Usuario from '../models/Usuario.js';
import Ejemplar from '../models/Ejemplar.js';

const crearError = (message, status) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

class UsuarioService {
    async obtenerTodos() {
        return await Usuario.find().select('-password').sort({ fechaRegistro: -1 });
    }

    async obtenerPorId(id) {
        return await Usuario.findById(id).select('-password');
    }

    async crearPorAdmin({ nombre, email, ciudad, password, role }) {
        const emailNormalizado = email.trim().toLowerCase();

        const existe = await Usuario.findOne({ email: emailNormalizado });
        if (existe) {
            throw crearError('Ya existe un usuario registrado con ese email', 400);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const usuario = await Usuario.create({
            nombre,
            email: emailNormalizado,
            ciudad,
            password: hashedPassword,
            role: role || 'user'
        });

        return {
            _id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            ciudad: usuario.ciudad,
            role: usuario.role,
            fechaRegistro: usuario.fechaRegistro
        };
    }

    async actualizarPerfil(id, { nombre, email, ciudad }) {
        return await Usuario.findByIdAndUpdate(
            id,
            { nombre, email, ciudad },
            { returnDocument: 'after', runValidators: true }
        ).select('-password');
    }

    async actualizarPorAdmin(id, { nombre, email, ciudad, role }) {
        const datosActualizar = { nombre, email, ciudad };
        if (role !== undefined) {
            datosActualizar.role = role;
        }

        return await Usuario.findByIdAndUpdate(
            id,
            datosActualizar,
            { returnDocument: 'after', runValidators: true }
        ).select('-password');
    }

    async eliminar(id) {
        const ejemplares = await Ejemplar.find({
            $or: [{ propietario: id }, { lectorActual: id }]
        });
        if (ejemplares.length > 0) {
            throw crearError(
                'No se puede eliminar un usuario que tiene ejemplares propios o en lectura',
                400
            );
        }

        return await Usuario.findByIdAndDelete(id).select('-password');
    }
}

export default new UsuarioService();
