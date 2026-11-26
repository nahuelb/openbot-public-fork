import type { SuggestNextMessageInput } from "@openbot/contracts/ipc";
import { NEXT_MESSAGE_SUGGESTION_CAPABILITY } from "@openbot/contracts/team-protocol/next-message-suggestion-v1";
import { createEffect, createSignal } from "solid-js";
import { useNextMessageSuggestions } from "../../../next-message-suggestions-preference";
import { serverSupportsCapability } from "../../servers/server-capabilities";
import { conversationPort } from "../conversation-port";
import type { ConversationProps } from "../conversation-types";

interface NextMessageSuggestion {
  readonly afterMessageId: string;
  readonly text: string;
}

const [suggestions, setSuggestions] = createSignal<ReadonlyMap<string, NextMessageSuggestion>>(new Map());
const requestedAnswers = new Set<string>();

function keepSuggestion(conversationKey: string, suggestion: NextMessageSuggestion | null): void {
  const next = new Map(suggestions());
  if (suggestion) next.set(conversationKey, suggestion);
  else next.delete(conversationKey);
  setSuggestions(next);
}

export interface NextMessageSuggestionDeps {
  props: ConversationProps;
  inChannel: boolean;
  composerEmpty: () => boolean;
}

export function createNextMessageSuggestion(deps: NextMessageSuggestionDeps) {
  const enabled = useNextMessageSuggestions();
  const { props } = deps;
  const available = () =>
    !deps.inChannel &&
    enabled() &&
    (props.runtime
      ? Boolean(props.runtime.suggestNextMessage)
      : serverSupportsCapability(props.server, NEXT_MESSAGE_SUGGESTION_CAPABILITY));
  const taskId = () => props.threads?.open?.id;
  const conversationKey = () => {
    const agentId = props.agent?.id;
    return agentId ? `${props.server?.id ?? "local"}:${agentId}:${taskId() ?? ""}` : undefined;
  };
  const idle = () => !props.activeTurnId;
  const latestAnswerId = () => {
    const last = props.messages.at(-1);
    return last?.author === "agent" && !last.streaming ? last.id : undefined;
  };

  let watched: { key: string | undefined; busy: boolean } = { key: undefined, busy: false };
  const [endedTurnIn, setEndedTurnIn] = createSignal<string | undefined>();
  createEffect(
    () => ({ key: conversationKey(), busy: !idle() }),
    (current) => {
      if (current.key && current.key === watched.key && watched.busy && !current.busy) setEndedTurnIn(current.key);
      watched = current;
    },
  );

  function request(key: string, answerId: string): void {
    const agentId = props.agent?.id;
    if (!agentId) return;
    const thread = taskId();
    const input: SuggestNextMessageInput = { agentId, ...(thread === undefined ? {} : { taskId: thread }) };
    const runtimeSuggest = props.runtime?.suggestNextMessage;
    const suggested = runtimeSuggest
      ? runtimeSuggest(input)
      : conversationPort().agent.suggestNextMessage(input, props.server?.id);
    void suggested.then(
      (text) => {
        if (text) keepSuggestion(key, { afterMessageId: answerId, text });
      },
      () => undefined,
    );
  }

  createEffect(
    () => ({
      ended: endedTurnIn(),
      key: conversationKey(),
      answerId: latestAnswerId(),
      ready: available() && idle() && deps.composerEmpty(),
    }),
    ({ ended, key, answerId, ready }) => {
      if (!ended || ended !== key || !answerId || !ready) return;
      setEndedTurnIn(undefined);
      const answerKey = `${key}:${answerId}`;
      if (requestedAnswers.has(answerKey)) return;
      requestedAnswers.add(answerKey);
      request(key, answerId);
    },
  );

  const suggestion = () => {
    const key = conversationKey();
    if (!key || !available() || !idle()) return undefined;
    const kept = suggestions().get(key);
    return kept && kept.afterMessageId === latestAnswerId() ? kept.text : undefined;
  };

  const dismiss = () => {
    const key = conversationKey();
    if (key) keepSuggestion(key, null);
  };

  return { suggestion, dismiss };
}
