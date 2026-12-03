import mongoose from 'mongoose';
import libroService from '../services/libroService.js';
import ejemplarService from '../services/ejemplarService.js';

class LibroController {
    async getAll(req, res) {
        try {
            const { titulo, autor, genero } = req.query;
            const libros = await libroService.obtenerTodos({ titulo, autor, genero });

            res.status(200).json({
                message: 'success',
                data: libros
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener los libros'
            });
        }
    }

    async getEjemplaresByLibro(req, res) {
        try {
            const { id } = req.params;
            const { estado } = req.query;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de libro no es válido'
                });
            }

            const ejemplares = await ejemplarService.obtenerPorLibro(
                id,
                { estado },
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
                message: 'Error al obtener los ejemplares del libro'
            });
        }
    }

    async getById(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de libro no es válido'
                });
            }

            const libro = await libroService.obtenerPorId(id);

            if (!libro) {
                return res.status(404).json({
                    message: 'Libro no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: libro
            });
        } catch (error) {
            res.status(500).json({
                message: 'Error al obtener el libro'
            });
        }
    }

    async create(req, res) {
        try {
            const { titulo, autor, genero, descripcion } = req.body;

            if (!titulo || !autor || !genero || !descripcion) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (titulo, autor, genero y descripcion)'
                });
            }

            const libro = await libroService.crear({
                titulo,
                autor,
                genero,
                descripcion
            });

            res.status(201).json({
                message: 'success',
                data: libro
            });
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errores = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    message: 'Error de validación',
                    errors: errores
                });
            }
            res.status(500).json({
                message: 'Error al crear el libro'
            });
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de libro no es válido'
                });
            }

            const { titulo, autor, genero, descripcion } = req.body;

            if (!titulo || !autor || !genero || !descripcion) {
                return res.status(400).json({
                    message: 'Faltan campos obligatorios (titulo, autor, genero y descripcion)'
                });
            }

            const libro = await libroService.actualizar(id, {
                titulo,
                autor,
                genero,
                descripcion
            });

            if (!libro) {
                return res.status(404).json({
                    message: 'Libro no encontrado'
                });
            }

            res.status(200).json({
                message: 'success',
                data: libro
            });
        } catch (error) {
            if (error.name === 'ValidationError') {
                const errores = Object.values(error.errors).map((err) => err.message);
                return res.status(400).json({
                    message: 'Error de validación',
                    errors: errores
                });
            }
            res.status(500).json({
                message: 'Error al actualizar el libro'
            });
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'El ID de libro no es válido'
                });
            }

            const libro = await libroService.eliminar(id);

            if (!libro) {
                return res.status(404).json({
                    message: 'Libro no encontrado'
                });
            }

            res.status(200).json({
                message: 'Libro eliminado correctamente'
            });
        } catch (error) {
            if (error.status) {
                return res.status(error.status).json({
                    message: error.message
                });
            }
            res.status(500).json({
                message: 'Error al eliminar el libro'
            });
        }
    }
}

export default LibroController;
