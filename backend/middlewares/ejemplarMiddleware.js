import mongoose from 'mongoose';
import Ejemplar from '../models/Ejemplar.js';

export const esPropietarioOAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID de ejemplar no es válido'
            });
        }

        const ejemplar = await Ejemplar.findById(id);

        if (!ejemplar) {
            return res.status(404).json({
                message: 'Ejemplar no encontrado'
            });
        }

        const esAdmin = req.user.role === 'admin';
        const esPropietario = String(ejemplar.propietario) === String(req.user.id);

        if (!esAdmin && !esPropietario) {
            return res.status(403).json({
                message: 'Solo el propietario original o un administrador puede realizar esta acción'
            });
        }

        req.ejemplar = ejemplar;
        next();
    } catch (error) {
        res.status(500).json({
            message: 'Error al verificar permisos sobre el ejemplar'
        });
    }
};

export const esLectorActual = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID de ejemplar no es válido'
            });
        }

        const ejemplar = await Ejemplar.findById(id);

        if (!ejemplar) {
            return res.status(404).json({
                message: 'Ejemplar no encontrado'
            });
        }

        const estaEnLectura = ejemplar.estado === 'en_lectura';
        const esLector =
            ejemplar.lectorActual !== null &&
            String(ejemplar.lectorActual) === String(req.user.id);

        if (!estaEnLectura || !esLector) {
            return res.status(403).json({
                message: 'Solo el lector actual de este ejemplar puede liberarlo'
            });
        }

        req.ejemplar = ejemplar;
        next();
    } catch (error) {
        res.status(500).json({
            message: 'Error al verificar el lector actual del ejemplar'
        });
    }
};
