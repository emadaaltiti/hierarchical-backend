
import { Request, Response } from "express";
import { prisma } from "../prisma";

export const NotificationController = {
  async list(req: Request, res: Response) {
    const notes = await prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
    res.json(notes);
  },

  async markRead(req: Request, res: Response) {
    const { id } = req.params;
    const n = await prisma.notification.update({ where: { id: Number(id) }, data: { read: true } });
    res.json(n);
  }
};
