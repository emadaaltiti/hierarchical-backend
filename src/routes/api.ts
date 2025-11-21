
import { Router } from "express";
import authRoutes from "../auth/auth.routes";
import { authenticateJWT } from "../middleware/auth";
import { permit } from "../middleware/roles";
import { OrgController } from "../controllers/org.controller";
import { DeptController } from "../controllers/dept.controller";
import { ProjectController } from "../controllers/project.controller";
import { TaskController } from "../controllers/task.controller";
import { NotificationController } from "../controllers/notification.controller";

const router = Router();

router.use("/auth", authRoutes);

router.post("/org", authenticateJWT, permit("ADMIN"), OrgController.create);
router.get("/org", authenticateJWT, permit("ADMIN", "MANAGER", "EMPLOYEE"), OrgController.list);

router.post("/departments", authenticateJWT, permit("ADMIN", "MANAGER"), DeptController.create);
router.get("/departments", authenticateJWT, permit("ADMIN", "MANAGER", "EMPLOYEE"), DeptController.list);

router.post("/projects", authenticateJWT, permit("ADMIN", "MANAGER"), ProjectController.create);
router.get("/projects", authenticateJWT, permit("ADMIN", "MANAGER", "EMPLOYEE"), ProjectController.list);

router.post("/tasks", authenticateJWT, permit("ADMIN", "MANAGER"), TaskController.create);
router.put("/tasks/:id", authenticateJWT, permit("ADMIN", "MANAGER", "EMPLOYEE"), TaskController.update);
router.get("/tasks", authenticateJWT, permit("ADMIN", "MANAGER", "EMPLOYEE"), TaskController.listByProject);

router.get("/notifications", authenticateJWT, permit("ADMIN", "MANAGER"), NotificationController.list);
router.put("/notifications/:id/read", authenticateJWT, permit("ADMIN", "MANAGER"), NotificationController.markRead);

export default router;
