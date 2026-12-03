import { Router } from 'express';
import LibroController from '../controllers/libroController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';

const router = Router();
const controller = new LibroController();

// Consultas públicas del catálogo de libros
router.get('/', controller.getAll);
router.get('/:id', controller.getById);

// Consultas y acciones que requieren autenticación
router.get('/:id/ejemplares', authMiddleware, controller.getEjemplaresByLibro);
router.post('/', authMiddleware, controller.create);

// Edición y eliminación reservadas para administradores
router.put('/:id', authMiddleware, roleMiddleware('admin'), controller.update);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), controller.delete);

export default router;
