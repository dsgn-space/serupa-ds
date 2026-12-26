// The numbers of docs/generated/health.json, loaded with the Health page. Not in health.tsx, which every component's page
// loads for its size table: they would all carry the whole file. undefined when the file hasn't been made.
import type { Health } from './health';

export const health = import.meta.glob<{ default: Health }>('./generated/health.json', { eager: true })['./generated/health.json']?.default;
