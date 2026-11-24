export type ShortcutVoiceMode = "dictation" | "conversation";

type ShortcutVoiceStarter = (mode: ShortcutVoiceMode) => boolean;

interface ShortcutVoiceRequest {
  key: string;
  mode: ShortcutVoiceMode;
  date: number;
}

const REQUEST_LIFETIME_MS = 60_000;

let pending: ShortcutVoiceRequest | null = null;
const starters = new Map<string, ShortcutVoiceStarter>();

function chatKey(serverId: string, agentId: string): string {
  return `${serverId}\u0000${agentId}`;
}

export function decodeShortcutVoiceMode(value: unknown): ShortcutVoiceMode | null {
  if (value === "dictation" || value === "conversation") return value;
  return null;
}

export function requestShortcutVoice(serverId: string, agentId: string, mode: ShortcutVoiceMode): void {
  const key = chatKey(serverId, agentId);
  if (starters.get(key)?.(mode)) {
    pending = null;
    return;
  }
  pending = { key, mode, date: Date.now() };
}

export function setShortcutVoiceStarter(serverId: string, agentId: string, start: ShortcutVoiceStarter): () => void {
  const key = chatKey(serverId, agentId);
  starters.set(key, start);
  if (pending?.key === key) {
    const fresh = Date.now() - pending.date < REQUEST_LIFETIME_MS;
    if (!fresh || start(pending.mode)) pending = null;
  }
  return () => {
    if (starters.get(key) === start) starters.delete(key);
  };
}

export function clearShortcutVoiceRequest(): void {
  pending = null;
}
