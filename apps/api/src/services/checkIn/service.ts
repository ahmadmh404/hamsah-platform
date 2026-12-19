import type { CheckInRepository } from "../../data/checkIn/repository";

export interface CheckInService {
  getBySituation: (situationId: string) => Promise<unknown[]>;
  submit: (data: Record<string, unknown>) => Promise<unknown>;
}

export function createCheckInService(repo: CheckInRepository): CheckInService {
  return {
    async getBySituation(situationId) {
      throw new Error("Not implemented");
    },
    async submit(data) {
      throw new Error("Not implemented");
    },
  };
}
