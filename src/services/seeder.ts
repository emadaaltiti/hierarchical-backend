import bcrypt from "bcrypt";
import { PrismaClient } from "../../prisma/prisma/generated/schema";  
export const prisma = new PrismaClient();
function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function seed(scale = 1.0) {
  console.log("Seeding with scale:", scale);

  await prisma.notification.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.department.deleteMany({});
  await prisma.organization.deleteMany({});
  await prisma.user.deleteMany({});

  const pw = await bcrypt.hash("password123", 10);
  const admin = await prisma.user.create({
    data: { username: "admin", email: "admin@example.com", passwordHash: pw, role: "ADMIN", fullName: "Admin User" }
  });
  const manager = await prisma.user.create({
    data: { username: "manager", email: "manager@example.com", passwordHash: pw, role: "MANAGER", fullName: "Manager User" }
  });
  const employee = await prisma.user.create({
    data: { username: "employee", email: "employee@example.com", passwordHash: pw, role: "EMPLOYEE", fullName: "Employee User" }
  });

  const org = await prisma.organization.create({ data: { name: "Acme Corporation" } });

  const baseDepts = Math.max(1, Math.round(100 * scale));
  console.log("Creating departments:", baseDepts);

  for (let i = 0; i < baseDepts; i++) {
    const dept = await prisma.department.create({
      data: {
        name: `Department ${i + 1}`,
        organizationId: org.id,
        managerId: i === 0 ? manager.id : null, 
      }
    });

    const projectsCount = Math.max(1, Math.round(randInt(50, 80) * scale));
    for (let p = 0; p < projectsCount; p++) {
      const project = await prisma.project.create({
        data: {
          name: `Dept${i + 1}-Project-${p + 1}`,
          departmentId: dept.id
        }
      });

      const tasksCount = Math.max(1, Math.round(randInt(100, 200) * scale));
      const bulk: {
        title: string;
        description: string;
        projectId: number;
        assigneeId: number | null;
      }[] = [];

      for (let t = 0; t < tasksCount; t++) {
        const title = `Task ${t + 1} for ${project.name}`;
        const assignee = Math.random() < 0.2 ? employee.id : null;

        bulk.push({
          title,
          description: `Auto-generated task ${t + 1}`,
          projectId: project.id,
          assigneeId: assignee
        });
      }

      while (bulk.length) {
        const chunk = bulk.splice(0, 200);
        await prisma.task.createMany({ data: chunk });
      }
    }
  }

  const firstDept = await prisma.department.findFirst({ where: { organizationId: org.id } });
  if (firstDept) {
    await prisma.user.update({
      where: { id: manager.id },
      data: { managedDept: { connect: { id: firstDept.id } } }
    });
  }

  console.log("Seeding finished.");
}

if (require.main === module) {
  const scale = process.env.SEED_SCALE ? parseFloat(process.env.SEED_SCALE) : 1.0;
  seed(scale)
    .then(() => {
      console.log("Seeding complete!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seeding failed:", err);
      process.exit(1);
    });
}
