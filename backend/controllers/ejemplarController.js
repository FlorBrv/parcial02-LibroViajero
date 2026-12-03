import mongoose from 'mongoose';
import ejemplarService, { validarUbicacionPublica } from '../services/ejemplarService.js';

class EjemplarController {
    async getAll(req, res) {
        try {
            const { estado, ubicacion, codigo } = req.query;
            const ejemplares = await ejemplarService.obtenerTodos(
                { estado, ubicacion, codigo },
                req.user
            );

            res.status(200).json({
                message: 'success',
                data: ejemplares
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al obtener los ejemplares'
            });
        }
    }

    async getMios(req, res) {
        try {
            const ejemplares = await ejemplarService.obtenerMios(req.user);

            res.status(200).json({
                message: 'success',
                data: ejemplares
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener tus ejemplares registrados'
            });
        }
    }

    async getMisLecturas(req, res) {
        try {
            const ejemplares = await ejemplarService.obtenerMisLecturas(req.user);

            res.status(200).json({
                message: 'success',
                data: ejemplares
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener tus lecturas actuales'
            });
        }
    }

    async getById(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de ejemplar no es válido'
                });
            }

            const ejemplar = await ejemplarService.obtenerPorId(id, req.user);

            if (!ejemplar) {
                return res.status(404).json({
                    message: 'Ejemplar no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: ejemplar
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener el ejemplar'
            });
        }
    }

    async create(req, res) {
        try {
            const { codigo, libro, ubicacion } = req.body;

            if (!codigo || !libro || !ubicacion) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (codigo, libro y ubicacion)'
                });
            }

            if (!mongoose.Types.ObjectId.isValid(libro)) {
                return res.status(400).json({
                    message: 'El ID de libro no es válido'
                });
            }

            const errorUbicacion = validarUbicacionPublica(ubicacion);
            if (errorUbicacion) {
                return res.status(400).json({
                    message: errorUbicacion
                });
            }

            const ejemplar = await ejemplarService.crear(
                { codigo, libro, ubicacion },
                req.user
            );

            res.status(201).json({
                message: 'success',
                data: ejemplar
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
                    message: 'Ya existe un ejemplar registrado con ese código'
                });
            }
            res.status(500).json({
                message: 'Error al crear el ejemplar'
            });
        }
    }

    async registrarHallazgo(req, res) {
        try {
            const { codigo } = req.body;

            if (!codigo || typeof codigo !== 'string' || !codigo.trim()) {
                return res.status(400).json({
                    message: 'Debés ingresar el código único del ejemplar'
                });
            }

            const ejemplar = await ejemplarService.registrarHallazgo(codigo, req.user);

            res.status(200).json({
                message: 'Hallazgo registrado correctamente. ¡Disfrutá tu lectura!',
                data: ejemplar
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al registrar el hallazgo del ejemplar'
            });
        }
    }

    async liberar(req, res) {
        try {
            const { id } = req.params;
            const { ubicacion } = req.body;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de ejemplar no es válido'
                });
            }

            const errorUbicacion = validarUbicacionPublica(ubicacion);
            if (errorUbicacion) {
                return res.status(400).json({
                    message: errorUbicacion
                });
            }

            const ejemplar = await ejemplarService.liberar(id, ubicacion, req.user);

            res.status(200).json({
                message: 'Ejemplar liberado correctamente. ¡Ya puede encontrar un nuevo lector!',
                data: ejemplar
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
            res.status(500).json({
                message: 'Error al liberar el ejemplar'
            });
        }
    }

    async retirar(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de ejemplar no es válido'
                });
            }

            const ejemplar = await ejemplarService.retirar(id, req.user);

            if (!ejemplar) {
                return res.status(404).json({
                    message: 'Ejemplar no encontrado'
                });
            }

            res.status(200).json({
                message: 'Ejemplar retirado de circulación correctamente',
                data: ejemplar
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al retirar el ejemplar'
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de ejemplar no es válido'
                });
            }

            const { codigo, libro, ubicacion } = req.body;

            if (!codigo || !libro || !ubicacion) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (codigo, libro y ubicacion)'
                });
            }

            if (!mongoose.Types.ObjectId.isValid(libro)) {
                return res.status(400).json({
                    message: 'El ID de libro no es válido'
                });
            }

            const errorUbicacion = validarUbicacionPublica(ubicacion);
            if (errorUbicacion) {
                return res.status(400).json({
                    message: errorUbicacion
                });
            }

            const ejemplar = await ejemplarService.actualizar(
                id,
                { codigo, libro, ubicacion },
                req.user
            );

            if (!ejemplar) {
                return res.status(404).json({
                    message: 'Ejemplar no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: ejemplar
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
                    message: 'Ya existe un ejemplar registrado con ese código'
                });
            }
            res.status(500).json({
                message: 'Error al actualizar el ejemplar'
            });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de ejemplar no es válido'
                });
            }

            const ejemplar = await ejemplarService.eliminar(id, req.user);

            if (!ejemplar) {
                return res.status(404).json({
                    message: 'Ejemplar no encontrado'
                });
            }

            res.status(200).json({
                message: 'Ejemplar eliminado correctamente'
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al eliminar el ejemplar'
            });
        }
    }
}

export default EjemplarController;
