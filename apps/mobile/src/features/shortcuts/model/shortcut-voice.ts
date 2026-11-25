import { AppState } from "react-native";

export type ShortcutVoiceMode = "dictation" | "conversation";

type ShortcutVoiceStarter = (mode: ShortcutVoiceMode) => boolean;

interface ShortcutVoiceRequest {
  key: string;
  mode: ShortcutVoiceMode;
  date: number;
}

const REQUEST_LIFETIME_MS = 60_000;

let pending: ShortcutVoiceRequest | null = null;
let watchingAppState = false;
const starters = new Map<string, ShortcutVoiceStarter>();

function chatKey(serverId: string, agentId: string): string {
  return `${serverId}\u0000${agentId}`;
}

function startPendingWhenActive(): void {
  if (!pending || AppState.currentState !== "active") return;
  if (Date.now() - pending.date >= REQUEST_LIFETIME_MS) {
    pending = null;
    return;
  }
  if (starters.get(pending.key)?.(pending.mode)) pending = null;
}

function watchAppState(): void {
  if (watchingAppState) return;
  watchingAppState = true;
  AppState.addEventListener("change", (state) => {
    if (state === "active") startPendingWhenActive();
  });
}

export function decodeShortcutVoiceMode(value: unknown): ShortcutVoiceMode | null {
  if (value === "dictation" || value === "conversation") return value;
  return null;
}

export function requestShortcutVoice(serverId: string, agentId: string, mode: ShortcutVoiceMode): void {
  pending = { key: chatKey(serverId, agentId), mode, date: Date.now() };
  watchAppState();
  startPendingWhenActive();
}

export function setShortcutVoiceStarter(serverId: string, agentId: string, start: ShortcutVoiceStarter): () => void {
  const key = chatKey(serverId, agentId);
  starters.set(key, start);
  if (pending?.key === key) startPendingWhenActive();
  return () => {
    if (starters.get(key) === start) starters.delete(key);
  };
}

export function clearShortcutVoiceRequest(): void {
  pending = null;
}
