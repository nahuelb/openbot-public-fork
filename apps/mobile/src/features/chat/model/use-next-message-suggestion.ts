import type { ConversationMessage } from "@openbot/contracts/ipc";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNextMessageSuggestionsPreference } from "@/features/settings/model/next-message-suggestions";
import {
  useMobileWorkspaceReader,
  useMobileWorkspaceSelector,
} from "@/features/workspace/context/mobile-workspace-context";
import {
  claimAnswer,
  keepNextMessageSuggestion,
  nextMessageChatKey,
  useNextMessageSuggestions,
} from "./next-message-suggestions";

function latestAnswerId(messages: readonly ConversationMessage[]): string | undefined {
  const last = messages.at(-1);
  return last && (last.author === "agent" || last.author === "assistant") && last.status === "completed"
    ? last.id
    : undefined;
}

export function useNextMessageSuggestion({
  serverId,
  agentId,
  messages,
  activeTurnId,
  draftEmpty,
}: {
  serverId: string;
  agentId: string | null;
  messages: readonly ConversationMessage[];
  activeTurnId: string | null;
  draftEmpty: boolean;
}): { text: string | undefined; dismiss: () => void } {
  const workspace = useMobileWorkspaceReader();
  const switchedOn = useNextMessageSuggestionsPreference((state) => state.enabled);
  const hostSuggests = useMobileWorkspaceSelector((current) => current.canSuggestNextMessage(serverId));
  const available = switchedOn && hostSuggests && agentId !== null;
  const key = agentId === null ? null : nextMessageChatKey(serverId, agentId);
  const idle = activeTurnId === null;
  const answerId = latestAnswerId(messages);

  const watched = useRef<{ key: string | null; busy: boolean }>({ key, busy: !idle });
  const [endedTurnIn, setEndedTurnIn] = useState<string | null>(null);
  useEffect(() => {
    const previous = watched.current;
    if (key && key === previous.key && previous.busy && idle) setEndedTurnIn(key);
    watched.current = { key, busy: !idle };
  }, [key, idle]);

  useEffect(() => {
    if (!endedTurnIn || endedTurnIn !== key || !agentId || !answerId || !available || !idle || !draftEmpty) return;
    setEndedTurnIn(null);
    if (!claimAnswer(`${key}\n${answerId}`)) return;
    workspace()
      .suggestNextMessage({ agentId }, serverId)
      .then(
        (text) => {
          if (text) keepNextMessageSuggestion(key, { serverId, afterMessageId: answerId, text });
        },
        () => undefined,
      );
  }, [endedTurnIn, key, agentId, answerId, available, idle, draftEmpty, serverId, workspace]);

  const kept = useNextMessageSuggestions((state) => (key ? state.suggestions[key] : undefined));
  const text = available && idle && kept && kept.afterMessageId === answerId ? kept.text : undefined;
  const dismiss = useCallback(() => {
    if (key) keepNextMessageSuggestion(key, null);
  }, [key]);
  return { text, dismiss };
}
