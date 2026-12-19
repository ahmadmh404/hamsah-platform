import type { RemindersRepository } from "../../data/reminders/repository";

export interface RemindersService {
  sendDue: (parentId: string) => Promise<void>;
}

export function createRemindersService(repo: RemindersRepository): RemindersService {
  return {
    async sendDue(parentId) {
      throw new Error("Not implemented");
    },
  };
}
