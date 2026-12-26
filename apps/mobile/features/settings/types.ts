import type { SettingsResponse, UpdateSettingsRequest } from "@hamsa/contracts";

export type Settings = SettingsResponse;

export type SettingsPatch = UpdateSettingsRequest;

export type SettingsPhase = "loading" | "ready" | "failed";

export type SettingsField = "theme" | "enabled" | "channel" | "quietHours";
