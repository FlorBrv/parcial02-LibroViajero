import Libro from '../models/Libro.js';
import Ejemplar from '../models/Ejemplar.js';

const crearError = (message, status) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

class LibroService {
    async obtenerTodos({ titulo, autor, genero } = {}) {
        const filtro = {};

        if (titulo) {
            filtro.titulo = { $regex: titulo, $options: 'i' };
        }
        if (autor) {
            filtro.autor = { $regex: autor, $options: 'i' };
        }
        if (genero) {
            filtro.genero = { $regex: genero, $options: 'i' };
        }

        return await Libro.find(filtro).sort({ titulo: 1 });
    }

    async obtenerPorId(id) {
        return await Libro.findById(id);
    }

    async crear({ titulo, autor, genero, descripcion }) {
        return await Libro.create({
            titulo,
            autor,
            genero,
            descripcion
        });
    }

    async actualizar(id, { titulo, autor, genero, descripcion }) {
        return await Libro.findByIdAndUpdate(
            id,
            { titulo, autor, genero, descripcion },
            { returnDocument: 'after', runValidators: true }
        );
    }

    async eliminar(id) {
        const ejemplares = await Ejemplar.find({ libro: id });
        if (ejemplares.length > 0) {
            throw crearError('No se puede eliminar un libro que tiene ejemplares asociados', 400);
        }

        return await Libro.findByIdAndDelete(id);
    }
}

export default new LibroService();
