import { Router } from 'express';
import UsuarioController from '../controllers/usuarioController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import roleMiddleware from '../middlewares/roleMiddleware.js';

const router = Router();
const controller = new UsuarioController();

// Rutas del propio usuario autenticado (deben ir ANTES de '/:id')
router.get('/me', authMiddleware, controller.getMe);
router.put('/me', authMiddleware, controller.updateMe);

// Rutas de administración de usuarios
router.get('/', authMiddleware, roleMiddleware('admin'), controller.getAll);
router.get('/:id', authMiddleware, roleMiddleware('admin'), controller.getById);
router.post('/', authMiddleware, roleMiddleware('admin'), controller.create);
router.put('/:id', authMiddleware, roleMiddleware('admin'), controller.update);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), controller.delete);

export default router;
