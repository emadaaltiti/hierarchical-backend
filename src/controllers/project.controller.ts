
import { Request, Response } from "express";
import { prisma } from "../prisma";

export const ProjectController = {
  async create(req: Request, res: Response) {
    const { name, departmentId } = req.body;
    if (!name || !departmentId) return res.status(400).json({ error: "name and departmentId required" });
    const project = await prisma.project.create({ data: { name, departmentId } });
    res.json(project);
  },

  async list(req: Request, res: Response) {
    const { departmentId } = req.query;
    const where = departmentId ? { departmentId: Number(departmentId) } : {};
    const projects = await prisma.project.findMany({ where, include: { tasks: true } });
    res.json(projects);
  }
};
