import { Router } from 'express';
import EjemplarController from '../controllers/ejemplarController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { esPropietarioOAdmin, esLectorActual } from '../middlewares/ejemplarMiddleware.js';

const router = Router();
const controller = new EjemplarController();

// Consultas generales y personales (las rutas literales van ANTES de '/:id')
router.get('/', authMiddleware, controller.getAll);
router.get('/mios', authMiddleware, controller.getMios);
router.get('/mis-lecturas', authMiddleware, controller.getMisLecturas);
router.post('/hallazgo', authMiddleware, controller.registrarHallazgo);

// Operaciones sobre un ejemplar puntual
router.get('/:id', authMiddleware, controller.getById);
router.post('/', authMiddleware, controller.create);
router.post('/:id/liberar', authMiddleware, esLectorActual, controller.liberar);
router.patch('/:id/retirar', authMiddleware, esPropietarioOAdmin, controller.retirar);
router.put('/:id', authMiddleware, esPropietarioOAdmin, controller.update);
router.delete('/:id', authMiddleware, esPropietarioOAdmin, controller.delete);

export default router;
