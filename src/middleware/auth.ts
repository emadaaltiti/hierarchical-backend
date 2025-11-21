
import { NextFunction, Response } from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { AuthRequest } from "../types";

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || "secret";

export function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Missing auth header" });

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.user = { id: payload.userId, role: payload.role, managedDeptId: payload.managedDeptId ?? null };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}
