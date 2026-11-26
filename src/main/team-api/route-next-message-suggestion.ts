import { parseSuggestNextMessage } from "@openbot/contracts/ipc";
import {
  NEXT_MESSAGE_SUGGESTION_CAPABILITY,
  NEXT_MESSAGE_SUGGESTION_ROUTES,
} from "@openbot/contracts/team-protocol/next-message-suggestion-v1";
import { sourceText } from "@openbot/i18n/source";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { TeamApiAgents } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAgentLevel } from "./request-helpers";

export async function routeNextMessageSuggestion(
  context: TeamApiRequestContext,
  agents: Pick<TeamApiAgents, "suggestNextMessage" | "listAgents">,
  hiddenAgentIds: ReadonlySet<string>,
): Promise<RouteOutcome> {
  const { method, url, capabilities, request, json } = context;
  if (method !== "POST" || url.pathname !== NEXT_MESSAGE_SUGGESTION_ROUTES.suggest) return "unmatched";
  if (!capabilities.has(NEXT_MESSAGE_SUGGESTION_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.requestFailed"));
  let input: ReturnType<typeof parseSuggestNextMessage>;
  try {
    input = parseSuggestNextMessage(await readJson(request));
  } catch {
    throw new HttpError(400, sourceText("error.team.requestFailed"));
  }
  if (hiddenAgentIds.has(input.agentId) || !agents.listAgents().some((agent) => agent.id === input.agentId))
    throw new HttpError(404, sourceText("error.team.agentNotFound"));
  requireAgentLevel(context, input.agentId, "chat");
  return json(200, { text: await runCauseEffect(agents.suggestNextMessage(input)) });
}
