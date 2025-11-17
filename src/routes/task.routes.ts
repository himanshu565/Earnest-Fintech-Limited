import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { TaskController } from '../controllers/task.controller';
import { authenticateToken } from '../middlewares/auth.middleware';
import { handleValidationErrors } from '../middlewares/validation.middleware';

const router = Router();

router.use(authenticateToken);

const createTaskValidation = [
  body('title').notEmpty().trim().isLength({ min: 1, max: 255 }),
  body('description').optional().trim(),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
  body('dueDate').optional().isISO8601(),
];

const updateTaskValidation = [
  param('id').isString().notEmpty(),
  body('title').optional().trim().isLength({ min: 1, max: 255 }),
  body('description').optional().trim(),
  body('status').optional().isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH']),
  body('dueDate').optional().isISO8601(),
];

const taskQueryValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('status').optional().isIn(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  query('search').optional().trim(),
];

router.get('/', taskQueryValidation, handleValidationErrors, TaskController.getTasks);
router.post('/', createTaskValidation, handleValidationErrors, TaskController.createTask);
router.get('/:id', TaskController.getTask);
router.patch('/:id', updateTaskValidation, handleValidationErrors, TaskController.updateTask);
router.delete('/:id', TaskController.deleteTask);
router.patch('/:id/toggle', TaskController.toggleTask);

export default router;