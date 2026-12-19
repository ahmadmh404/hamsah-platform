export interface CheckInRepository {
  findBySituation: (situationId: string) => Promise<unknown[]>;
  create: (data: Record<string, unknown>) => Promise<unknown>;
}

export function createCheckInRepository(): CheckInRepository {
  return {
    async findBySituation(situationId) {
      throw new Error("Not implemented");
    },
    async create(data) {
      throw new Error("Not implemented");
    },
  };
}
