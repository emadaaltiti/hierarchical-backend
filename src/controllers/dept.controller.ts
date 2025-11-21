
import { Request, Response } from "express";
import { prisma } from "../prisma";

export const DeptController = {
  async create(req: Request, res: Response) {
    const { name, organizationId, managerId } = req.body;
    if (!name || !organizationId) return res.status(400).json({ error: "name and organizationId required" });
    const dept = await prisma.department.create({
      data: {
        name,
        organizationId,
        managerId: managerId || null
      }
    });
    res.json(dept);
  },

  async list(req: Request, res: Response) {
    const { organizationId } = req.query;
    const where = organizationId ? { organizationId: Number(organizationId) } : {};
    const depts = await prisma.department.findMany({ where, include: { projects: true, manager: true } });
    res.json(depts);
  }
};
