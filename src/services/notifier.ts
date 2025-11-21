
import { prisma } from "../prisma";

type UpdateEntry = {
  projectId: number;
  taskIds: Set<number>;
};

const buffers = new Map<number, UpdateEntry>();
const BATCH_DELAY_MS = 4000;
const timers = new Map<number, NodeJS.Timeout>();

async function flushProject(projectId: number) {
  const entry = buffers.get(projectId);
  if (!entry) return;
  const count = entry.taskIds.size;
  const msg = `${count} task${count === 1 ? "" : "s"} updated in Project ${projectId}`;
  await prisma.notification.create({
    data: {
      message: msg,
      projectId,
      payload: { taskIds: Array.from(entry.taskIds) }
    }
  });
  buffers.delete(projectId);
  const t = timers.get(projectId);
  if (t) clearTimeout(timers.get(projectId) as NodeJS.Timeout);
  timers.delete(projectId);
}

export const Notifier = {
  scheduleTaskUpdate(projectId: number, taskId: number) {
    let entry = buffers.get(projectId);
    if (!entry) {
      entry = { projectId, taskIds: new Set<number>() };
      buffers.set(projectId, entry);
    }
    entry.taskIds.add(taskId);

    if (!timers.get(projectId)) {
      const t = setTimeout(() => flushProject(projectId), BATCH_DELAY_MS);
      timers.set(projectId, t);
    }
  },

  async flushAll() {
    const keys = Array.from(buffers.keys());
    await Promise.all(keys.map(k => flushProject(k)));
  }
};
