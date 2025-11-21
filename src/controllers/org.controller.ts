
import { Request, Response } from "express";
import { prisma } from "../prisma";

export const OrgController = {
  async create(req: Request, res: Response) {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "name required" });
    const org = await prisma.organization.create({ data: { name } });
    res.json(org);
  },

  async list(req: Request, res: Response) {
    const orgs = await prisma.organization.findMany({ include: { departments: true } });
    res.json(orgs);
  }
};
