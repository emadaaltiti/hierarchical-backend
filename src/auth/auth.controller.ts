
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { prisma } from "../prisma";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

export const AuthController = {
  async login(req: Request, res: Response) {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "username & password required" });
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ userId: user.id, role: user.role, managedDeptId: user.managedDeptId ?? null }, JWT_SECRET, {
      expiresIn: "8h",
    });

    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  }
};
