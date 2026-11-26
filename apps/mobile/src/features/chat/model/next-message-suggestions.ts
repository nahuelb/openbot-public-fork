import { create } from "zustand";

export interface NextMessageSuggestion {
  serverId: string;
  afterMessageId: string;
  text: string;
}

export const useNextMessageSuggestions = create<{ suggestions: Readonly<Record<string, NextMessageSuggestion>> }>(
  () => ({
    suggestions: {},
  }),
);
const requestedAnswers = new Set<string>();

export function claimAnswer(answerKey: string): boolean {
  if (requestedAnswers.has(answerKey)) return false;
  requestedAnswers.add(answerKey);
  return true;
}

export function nextMessageChatKey(serverId: string, agentId: string): string {
  return `${serverId}\n${agentId}`;
}

export function keepNextMessageSuggestion(key: string, suggestion: NextMessageSuggestion | null): void {
  useNextMessageSuggestions.setState(({ suggestions }) => {
    const { [key]: _previous, ...rest } = suggestions;
    return { suggestions: suggestion ? { ...rest, [key]: suggestion } : rest };
  });
}

export function deleteNextMessageSuggestions(): void {
  requestedAnswers.clear();
  useNextMessageSuggestions.setState({ suggestions: {} });
}

export function deleteServerNextMessageSuggestions(serverIds: ReadonlySet<string>): void {
  useNextMessageSuggestions.setState(({ suggestions }) => {
    const kept = Object.entries(suggestions).filter(([, suggestion]) => !serverIds.has(suggestion.serverId));
    return kept.length === Object.keys(suggestions).length ? {} : { suggestions: Object.fromEntries(kept) };
  });
}
