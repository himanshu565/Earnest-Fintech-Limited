import prisma from '../db/client';
import { Task, TaskStatus, Priority, PaginationParams, TaskFilters } from '../types';

export class TaskService {
  static async createTask(
    userId: string,
    title: string,
    description?: string,
    priority?: Priority,
    dueDate?: Date
  ): Promise<Task> {
    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,  
        priority: priority || Priority.MEDIUM,
        dueDate: dueDate || null,         
        userId,
      },
    });

    return task as Task;
  }

  static async getTasks(
    userId: string,
    filters: TaskFilters = {},
    pagination: PaginationParams = { page: 1, limit: 10 }
  ): Promise<{ tasks: Task[]; total: number }> {
    const { page, limit } = pagination;
    const { status, search } = filters;
    
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(status && { status }),
      ...(search && {
        title: {
          contains: search,
          mode: 'insensitive' as const,
        },
      }),
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.task.count({ where }),
    ]);

    return { tasks: tasks as Task[], total };
  }

  static async getTaskById(id: string, userId: string): Promise<Task | null> {
    const task = await prisma.task.findFirst({
      where: {
        id,
        userId,
      },
    });

    return task as Task | null;
  }

  static async updateTask(
    id: string,
    userId: string,
    updates: Partial<Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<Task> {
    const task = await this.getTaskById(id, userId);
    if (!task) {
      throw new Error('Task not found');
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updates,
    });

    return updatedTask as Task;
  }

  static async toggleTaskStatus(id: string, userId: string): Promise<Task> {
    const task = await this.getTaskById(id, userId);
    if (!task) {
      throw new Error('Task not found');
    }

    const newStatus = task.status === TaskStatus.COMPLETED ? TaskStatus.PENDING : TaskStatus.COMPLETED;

    const updatedTask = await prisma.task.update({
      where: { id },
      data: { status: newStatus },
    });

    return updatedTask as Task;
  }

  static async deleteTask(id: string, userId: string): Promise<void> {
    const task = await this.getTaskById(id, userId);
    if (!task) {
      throw new Error('Task not found');
    }

    await prisma.task.delete({
      where: { id },
    });
  }
}