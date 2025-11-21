
import { Request, Response } from "express";
import { prisma } from "../prisma";
import { Notifier } from "../services/notifier";
import { AuthRequest } from "../types";



export const TaskController = {
  async create(req: AuthRequest, res: Response) {
    const { title, description, projectId, assigneeId } = req.body;
    if (!title || !projectId) return res.status(400).json({ error: "title and projectId required" });

    const role = req.user?.role;
    if (role === "EMPLOYEE") return res.status(403).json({ error: "Employees cannot create tasks" });

    if (role === "MANAGER") {
      const project = await prisma.project.findUnique({ where: { id: projectId }, include: { department: true } });
      if (!project) return res.status(404).json({ error: "Project not found" });
      if (project.departmentId !== req.user?.managedDeptId) {
        return res.status(403).json({ error: "Manager can only create tasks in their department" });
      }
    }

    const task = await prisma.task.create({
      data: { title, description: description || null, projectId, assigneeId: assigneeId || null }
    });

    Notifier.scheduleTaskUpdate(projectId, task.id);

    res.json(task);
  },

  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { title, description, status, assigneeId } = req.body;
    const taskId = Number(id);
    const task = await prisma.task.findUnique({ where: { id: taskId }, include: { project: { include: { department: true } } } });
    if (!task) return res.status(404).json({ error: "Task not found" });

    const role = req.user?.role;
    if (role === "EMPLOYEE") {
      if (req.user?.id !== task.assigneeId) return res.status(403).json({ error: "Employees can only update assigned tasks" });
    } else if (role === "MANAGER") {
      if (task.project.departmentId !== req.user?.managedDeptId) return res.status(403).json({ error: "Manager can only modify tasks in their department" });
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: { title, description, status, assigneeId }
    });

    Notifier.scheduleTaskUpdate(task.projectId, updated.id);

    res.json(updated);
  },

  async listByProject(req: AuthRequest, res: Response) {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).json({ error: "projectId query required" });
    const tasks = await prisma.task.findMany({ where: { projectId: Number(projectId) } });
    res.json(tasks);
  }
};
