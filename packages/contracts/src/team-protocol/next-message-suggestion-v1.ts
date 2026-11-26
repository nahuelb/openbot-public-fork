import { decodeNextMessageSuggestion, NEXT_MESSAGE_SUGGESTION_TEXT_LIMIT } from "../ipc-agent-next-message";
import { isDynamicRecord } from "../runtime-values";
import { adminRoute, fields, identifier, nullable, type OptionalRouteCodec, string } from "./admin-wire";

export const NEXT_MESSAGE_SUGGESTION_CAPABILITY = "next-message-suggestion-v1";

export const NEXT_MESSAGE_SUGGESTION_ROUTES = {
  suggest: "/v1/agents/next-message-suggestion",
} as const;

export const NEXT_MESSAGE_SUGGESTION_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [
    NEXT_MESSAGE_SUGGESTION_ROUTES.suggest,
    adminRoute(
      fields({ agentId: identifier }, { taskId: identifier }),
      fields({ text: nullable(string(NEXT_MESSAGE_SUGGESTION_TEXT_LIMIT)) }),
    ),
  ],
]);

export function decodeNextMessageSuggestionResponse(value: unknown): string | null {
  if (!isDynamicRecord(value)) throw new Error("Invalid next message suggestion.");
  return decodeNextMessageSuggestion(value.text);
}
