import { randomUUID } from "crypto";

export function generateId(): string {
  return randomUUID();
}

export function now(): Date {
  return new Date();
}
