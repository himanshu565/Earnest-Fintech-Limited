import { Request } from 'express';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  description: string | null; 
  status: TaskStatus;
  priority: Priority;
  dueDate: Date | null;        
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface JWTPayload {
  userId: string;
  email: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface TaskFilters {
  status?: TaskStatus;
  search?: string;
}

export interface AuthRequest extends Request {
  user?: JWTPayload;
}