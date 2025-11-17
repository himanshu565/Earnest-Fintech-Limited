import { Response } from 'express';
import { AuthRequest } from '../types';
import { TaskService } from '../services/task.service';
import { TaskStatus } from '../types';

export class TaskController {
  static async createTask(req: AuthRequest, res: Response) {
    try {
      const { title, description, priority, dueDate } = req.body;
      const userId = req.user!.userId;

      const task = await TaskService.createTask(
        userId,
        title,
        description,
        priority,
        dueDate ? new Date(dueDate) : undefined
      );

      res.status(201).json({
        message: 'Task created successfully',
        task,
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getTasks(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const status = req.query.status as TaskStatus;
      const search = req.query.search as string;

      const filters = { status, search };
      const pagination = { page, limit };

      const result = await TaskService.getTasks(userId, filters, pagination);

      res.json({
        tasks: result.tasks,
        pagination: {
          page,
          limit,
          total: result.total,
          pages: Math.ceil(result.total / limit),
        },
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;

      const task = await TaskService.getTaskById(id, userId);

      if (!task) {
        return res.status(404).json({ error: 'Task not found' });
      }

      res.json({ task });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async updateTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const updates = req.body;

      const task = await TaskService.updateTask(id, userId, updates);

      res.json({
        message: 'Task updated successfully',
        task,
      });
    } catch (error: any) {
      if (error.message === 'Task not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  static async toggleTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;

      const task = await TaskService.toggleTaskStatus(id, userId);

      res.json({
        message: 'Task status toggled successfully',
        task,
      });
    } catch (error: any) {
      if (error.message === 'Task not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }

  static async deleteTask(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;

      await TaskService.deleteTask(id, userId);

      res.json({ message: 'Task deleted successfully' });
    } catch (error: any) {
      if (error.message === 'Task not found') {
        return res.status(404).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }
}