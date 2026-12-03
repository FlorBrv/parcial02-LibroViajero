import crypto from 'crypto';
import Ejemplar from '../models/Ejemplar.js';
import Libro from '../models/Libro.js';

export const ESTADOS_VALIDOS = ['disponible', 'en_lectura', 'retirado'];

const CARACTERES_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const generarCodigoUnico = async () => {
    for (let intento = 0; intento < 10; intento++) {
        const bytes = crypto.randomBytes(8);
        let sufijo = '';
        for (let i = 0; i < 8; i++) {
            sufijo += CARACTERES_CODIGO[bytes[i] % CARACTERES_CODIGO.length];
        }
        const codigo = `LV-${sufijo}`;
        const existe = await Ejemplar.findOne({ codigo });
        if (!existe) {
            return codigo;
        }
    }
    throw new Error('No se pudo generar un código único para el ejemplar');
};

const crearError = (message, status) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

export const validarUbicacionPublica = (ubicacion) => {
    if (!ubicacion || typeof ubicacion !== 'object' || Array.isArray(ubicacion)) {
        return 'La ubicación pública debe enviarse como objeto con provincia, localidad, nombreLugar y direccion';
    }

    const { provincia, localidad, nombreLugar, direccion } = ubicacion;

    if (!provincia || !localidad || !nombreLugar || !direccion) {
        return 'Faltan campos obligatorios en la ubicación pública (provincia, localidad, nombreLugar y direccion)';
    }

    return null;
};

export const formatearEjemplarParaUsuario = (ejemplarDoc, usuarioActual) => {
    const ejemplar = ejemplarDoc.toObject ? ejemplarDoc.toObject() : { ...ejemplarDoc };

    const propietarioId = ejemplar.propietario?._id
        ? String(ejemplar.propietario._id)
        : String(ejemplar.propietario);

    const lectorActualId = ejemplar.lectorActual
        ? ejemplar.lectorActual._id
            ? String(ejemplar.lectorActual._id)
            : String(ejemplar.lectorActual)
        : null;

    const userId = String(usuarioActual.id);
    const puedeVerCodigo =
        usuarioActual.role === 'admin' ||
        propietarioId === userId ||
        (lectorActualId !== null && lectorActualId === userId);

    if (!puedeVerCodigo) {
        delete ejemplar.codigo;
    }

    ejemplar.ubicacionEsHistorica = ejemplar.estado === 'en_lectura';

    return ejemplar;
};

class EjemplarService {
    async obtenerTodos({ estado, ubicacion, codigo } = {}, usuarioActual) {
        const filtro = {};

        if (estado) {
            const estadoNormalizado = estado.toLowerCase();
            if (!ESTADOS_VALIDOS.includes(estadoNormalizado)) {
                throw crearError('El estado debe ser disponible, en_lectura o retirado', 400);
            }
            filtro.estado = estadoNormalizado;
        }

        if (ubicacion) {
            const regex = { $regex: ubicacion, $options: 'i' };
            filtro.$or = [
                { 'ubicacion.provincia': regex },
                { 'ubicacion.localidad': regex },
                { 'ubicacion.nombreLugar': regex },
                { 'ubicacion.direccion': regex }
            ];
        }

        if (codigo) {
            if (usuarioActual.role !== 'admin') {
                throw crearError('Solo un administrador puede filtrar ejemplares por código', 403);
            }
            filtro.codigo = codigo.trim().toUpperCase();
        }

        const ejemplares = await Ejemplar.find(filtro)
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad')
            .sort({ fechaRegistro: -1 });

        return ejemplares.map((ejemplar) =>
            formatearEjemplarParaUsuario(ejemplar, usuarioActual)
        );
    }

    async obtenerPorLibro(libroId, { estado } = {}, usuarioActual) {
        const libroExiste = await Libro.findById(libroId);
        if (!libroExiste) {
            throw crearError('Libro no encontrado', 404);
        }

        const filtro = { libro: libroId };

        if (estado) {
            const estadoNormalizado = estado.toLowerCase();
            if (!ESTADOS_VALIDOS.includes(estadoNormalizado)) {
                throw crearError('El estado debe ser disponible, en_lectura o retirado', 400);
            }
            filtro.estado = estadoNormalizado;
        }

        const ejemplares = await Ejemplar.find(filtro)
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad')
            .sort({ fechaRegistro: -1 });

        return ejemplares.map((ejemplar) =>
            formatearEjemplarParaUsuario(ejemplar, usuarioActual)
        );
    }

    async obtenerPorId(id, usuarioActual) {
        const ejemplar = await Ejemplar.findById(id)
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad');

        if (!ejemplar) {
            return null;
        }

        return formatearEjemplarParaUsuario(ejemplar, usuarioActual);
    }

    async obtenerMios(usuarioActual) {
        const ejemplares = await Ejemplar.find({ propietario: usuarioActual.id })
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad')
            .sort({ fechaRegistro: -1 });

        return ejemplares.map((ejemplar) =>
            formatearEjemplarParaUsuario(ejemplar, usuarioActual)
        );
    }

    async obtenerMisLecturas(usuarioActual) {
        const ejemplares = await Ejemplar.find({
            lectorActual: usuarioActual.id,
            estado: 'en_lectura'
        })
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad')
            .sort({ fechaRegistro: -1 });

        return ejemplares.map((ejemplar) =>
            formatearEjemplarParaUsuario(ejemplar, usuarioActual)
        );
    }

    async registrarHallazgo(codigo, usuarioActual) {
        const codigoNormalizado = codigo.trim().toUpperCase();

        // evita hallazgos simultáneos sobre un mismo ejemplar
        const ejemplarActualizado = await Ejemplar.findOneAndUpdate(
            {
                codigo: codigoNormalizado,
                estado: 'disponible',
                propietario: { $ne: usuarioActual.id }
            },
            {
                estado: 'en_lectura',
                lectorActual: usuarioActual.id
            },
            { returnDocument: 'after' }
        )
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad');

        if (!ejemplarActualizado) {
            const existente = await Ejemplar.findOne({ codigo: codigoNormalizado });

            if (!existente) {
                throw crearError('No existe ningún ejemplar con ese código', 404);
            }

            if (String(existente.propietario) === String(usuarioActual.id)) {
                throw crearError('No podés registrar el hallazgo de tu propio ejemplar', 400);
            }

            if (existente.estado === 'en_lectura') {
                throw crearError('Este ejemplar ya fue encontrado y se encuentra en lectura', 409);
            }

            if (existente.estado === 'retirado') {
                throw crearError('Este ejemplar fue retirado de circulación', 409);
            }

            throw crearError('Este ejemplar no está disponible para registrar un hallazgo', 409);
        }

        return formatearEjemplarParaUsuario(ejemplarActualizado, usuarioActual);
    }

    async liberar(id, ubicacion, usuarioActual) {
        const ejemplarLiberado = await Ejemplar.findOneAndUpdate(
            {
                _id: id,
                estado: 'en_lectura',
                lectorActual: usuarioActual.id
            },
            {
                estado: 'disponible',
                lectorActual: null,
                ubicacion: {
                    provincia: ubicacion.provincia,
                    localidad: ubicacion.localidad,
                    nombreLugar: ubicacion.nombreLugar,
                    direccion: ubicacion.direccion,
                    referencia: ubicacion.referencia || ''
                }
            },
            { returnDocument: 'after', runValidators: true }
        )
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad');

        if (!ejemplarLiberado) {
            throw crearError('Solo el lector actual puede liberar este ejemplar', 403);
        }

        return formatearEjemplarParaUsuario(ejemplarLiberado, usuarioActual);
    }

    async retirar(id, usuarioActual) {
        const ejemplarExistente = await Ejemplar.findById(id);
        if (!ejemplarExistente) {
            return null;
        }

        const esAdmin = usuarioActual.role === 'admin';
        const esPropietario = String(ejemplarExistente.propietario) === String(usuarioActual.id);

        if (!esAdmin && !esPropietario) {
            throw crearError(
                'Solo el propietario original o un administrador puede retirar este ejemplar',
                403
            );
        }

        if (ejemplarExistente.estado === 'retirado') {
            throw crearError('El ejemplar ya se encuentra retirado de circulación', 400);
        }

        if (!esAdmin && ejemplarExistente.estado === 'en_lectura') {
            throw crearError(
                'No podés retirar un ejemplar mientras otro lector lo tiene en lectura',
                400
            );
        }

        const ejemplarRetirado = await Ejemplar.findByIdAndUpdate(
            id,
            {
                estado: 'retirado',
                lectorActual: null
            },
            { returnDocument: 'after', runValidators: true }
        )
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad');

        return formatearEjemplarParaUsuario(ejemplarRetirado, usuarioActual);
    }

    async crear({ libro, ubicacion }, usuarioActual) {
        const libroExiste = await Libro.findById(libro);
        if (!libroExiste) {
            throw crearError('El libro indicado no existe', 404);
        }

        // El código se genera automáticamente y el propietario se toma del JWT
        const codigo = await generarCodigoUnico();

        const nuevoEjemplar = await Ejemplar.create({
            codigo,
            libro,
            propietario: usuarioActual.id,
            lectorActual: null,
            estado: 'disponible',
            ubicacion: {
                provincia: ubicacion.provincia,
                localidad: ubicacion.localidad,
                nombreLugar: ubicacion.nombreLugar,
                direccion: ubicacion.direccion,
                referencia: ubicacion.referencia || ''
            }
        });

        const ejemplarPopulado = await Ejemplar.findById(nuevoEjemplar._id)
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad');

        return formatearEjemplarParaUsuario(ejemplarPopulado, usuarioActual);
    }

    async actualizar(id, { libro, ubicacion }, usuarioActual) {
        const ejemplarExistente = await Ejemplar.findById(id);
        if (!ejemplarExistente) {
            return null;
        }

        const esAdmin = usuarioActual.role === 'admin';
        const esPropietario = String(ejemplarExistente.propietario) === String(usuarioActual.id);

        if (!esAdmin && !esPropietario) {
            throw crearError(
                'Solo el propietario original o un administrador puede modificar este ejemplar',
                403
            );
        }

        if (!esAdmin && ejemplarExistente.estado === 'en_lectura') {
            throw crearError(
                'No podés modificar los datos de un ejemplar mientras está en lectura',
                400
            );
        }

        const libroExiste = await Libro.findById(libro);
        if (!libroExiste) {
            throw crearError('El libro indicado no existe', 404);
        }

        // No se modifica codigo, propietario, estado ni lectorActual desde el PUT general
        const ejemplarActualizado = await Ejemplar.findByIdAndUpdate(
            id,
            {
                libro,
                ubicacion: {
                    provincia: ubicacion.provincia,
                    localidad: ubicacion.localidad,
                    nombreLugar: ubicacion.nombreLugar,
                    direccion: ubicacion.direccion,
                    referencia: ubicacion.referencia || ''
                }
            },
            { returnDocument: 'after', runValidators: true }
        )
            .populate('libro')
            .populate('propietario', 'nombre ciudad')
            .populate('lectorActual', 'nombre ciudad');

        return formatearEjemplarParaUsuario(ejemplarActualizado, usuarioActual);
    }

    async eliminar(id, usuarioActual) {
        const ejemplarExistente = await Ejemplar.findById(id);
        if (!ejemplarExistente) {
            return null;
        }

        const esAdmin = usuarioActual.role === 'admin';
        const esPropietario = String(ejemplarExistente.propietario) === String(usuarioActual.id);

        if (!esAdmin && !esPropietario) {
            throw crearError(
                'Solo el propietario original o un administrador puede eliminar este ejemplar',
                403
            );
        }

        if (ejemplarExistente.estado === 'en_lectura') {
            throw crearError(
                'No se puede eliminar un ejemplar mientras se encuentra en lectura',
                400
            );
        }

        return await Ejemplar.findByIdAndDelete(id);
    }
}

export default new EjemplarService();
