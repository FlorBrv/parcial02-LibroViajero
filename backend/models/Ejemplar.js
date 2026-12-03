import mongoose from 'mongoose';

const ubicacionSchema = new mongoose.Schema(
    {
        provincia: {
            type: String,
            required: [true, 'La provincia es obligatoria'],
            trim: true,
            minlength: [2, 'La provincia debe tener al menos 2 caracteres'],
            maxlength: [80, 'La provincia no puede superar los 80 caracteres']
        },
        localidad: {
            type: String,
            required: [true, 'La localidad es obligatoria'],
            trim: true,
            minlength: [2, 'La localidad debe tener al menos 2 caracteres'],
            maxlength: [80, 'La localidad no puede superar los 80 caracteres']
        },
        nombreLugar: {
            type: String,
            required: [true, 'El nombre del lugar público es obligatorio'],
            trim: true,
            minlength: [2, 'El nombre del lugar debe tener al menos 2 caracteres'],
            maxlength: [100, 'El nombre del lugar no puede superar los 100 caracteres']
        },
        direccion: {
            type: String,
            required: [true, 'La dirección del espacio público es obligatoria'],
            trim: true,
            minlength: [3, 'La dirección debe tener al menos 3 caracteres'],
            maxlength: [120, 'La dirección no puede superar los 120 caracteres']
        },
        referencia: {
            type: String,
            trim: true,
            maxlength: [150, 'La referencia no puede superar los 150 caracteres'],
            default: ''
        }
    },
    { _id: false }
);

const ejemplarSchema = new mongoose.Schema({
    codigo: {
        type: String,
        required: [true, 'El código identificador es obligatorio'],
        unique: true,
        trim: true,
        uppercase: true,
        minlength: [3, 'El código debe tener al menos 3 caracteres'],
        maxlength: [30, 'El código no puede superar los 30 caracteres']
    },
    libro: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Libro',
        required: [true, 'El libro es obligatorio']
    },
    propietario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: [true, 'El propietario original es obligatorio']
    },
    lectorActual: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        default: null
    },
    estado: {
        type: String,
        enum: {
            values: ['disponible', 'en_lectura', 'retirado'],
            message: 'El estado debe ser disponible, en_lectura o retirado'
        },
        default: 'disponible'
    },
    ubicacion: {
        type: ubicacionSchema,
        required: [true, 'La ubicación pública es obligatoria']
    },
    fechaRegistro: {
        type: Date,
        default: Date.now
    }
});

const Ejemplar = mongoose.model('Ejemplar', ejemplarSchema, 'ejemplares');

export default Ejemplar;
