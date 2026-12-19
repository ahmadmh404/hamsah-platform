export interface RemindersRepository {
  findDue: (parentId: string, now: Date) => Promise<unknown[]>;
}

export function createRemindersRepository(): RemindersRepository {
  return {
    async findDue(parentId, now) {
      throw new Error("Not implemented");
    },
  };
}
