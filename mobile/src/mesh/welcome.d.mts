import type { RadioStatus } from "./sync/native";
export function readGifts(raw: string | null): string[] | null;
export function planLabel(when: string, now?: Date): string;
export function radioLabel(status: RadioStatus): string;
