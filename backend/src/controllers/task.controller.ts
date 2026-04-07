import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import * as taskService from '../services/task.service';
import { TaskStatus, Priority } from '@prisma/client';

export async function getTasks(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const q = req.query as Record<string, string>;
    const result = await taskService.getTasks(req.user!.id, {
      page: q.page ? parseInt(q.page) : undefined,
      limit: q.limit ? parseInt(q.limit) : undefined,
      status: q.status as TaskStatus | undefined,
      priority: q.priority as Priority | undefined,
      search: q.search,
      sortBy: q.sortBy as any,
      sortDir: q.sortDir as any,
    });
    res.json(result);
  } catch (err) { next(err); }
}

export async function getTask(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user!.id);
    res.json(task);
  } catch (err) { next(err); }
}

export async function createTask(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const task = await taskService.createTask(req.user!.id, req.body);
    res.status(201).json(task);
  } catch (err) { next(err); }
}

export async function updateTask(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const task = await taskService.updateTask(req.params.id, req.user!.id, req.body);
    res.json(task);
  } catch (err) { next(err); }
}

export async function deleteTask(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await taskService.deleteTask(req.params.id, req.user!.id);
    res.status(204).send();
  } catch (err) { next(err); }
}

export async function toggleTask(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const task = await taskService.toggleTask(req.params.id, req.user!.id);
    res.json(task);
  } catch (err) { next(err); }
}
