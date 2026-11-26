import { isIdentifier } from "./ipc-bounded-values";
import { isDynamicRecord } from "./runtime-values";

export const NEXT_MESSAGE_SUGGESTION_TEXT_LIMIT = 1_000;

export interface SuggestNextMessageInput {
  agentId: string;
  taskId?: string;
}

export function parseSuggestNextMessage(value: unknown): SuggestNextMessageInput {
  if (
    !isDynamicRecord(value) ||
    !isIdentifier(value.agentId) ||
    (value.taskId !== undefined && !isIdentifier(value.taskId))
  ) {
    throw new Error("Provide a valid next message request.");
  }
  return { agentId: value.agentId, ...(value.taskId === undefined ? {} : { taskId: value.taskId }) };
}

export function decodeNextMessageSuggestion(value: unknown): string | null {
  if (value === null) return null;
  if (typeof value !== "string" || value.length > NEXT_MESSAGE_SUGGESTION_TEXT_LIMIT)
    throw new Error("Invalid next message suggestion.");
  return value;
}
