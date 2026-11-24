import type { ShortcutVoiceMode } from "./shortcut-voice";

export interface ShortcutTarget {
  serverId: string;
  agentId: string;
}

export type ShortcutOpenTarget =
  | {
      screen: "chat";
      agentId: string;
      draft: { serverId: string; text: string } | null;
      voice: { serverId: string; mode: ShortcutVoiceMode } | null;
    }
  | { screen: "settings" }
  | { screen: "home" };
