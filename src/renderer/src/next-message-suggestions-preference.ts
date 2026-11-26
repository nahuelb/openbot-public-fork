import { createSignal } from "solid-js";

const NEXT_MESSAGE_SUGGESTIONS_STORAGE_KEY = "openbot:next-message-suggestions";

let unsavedPreference: boolean | undefined;

export function readNextMessageSuggestions(): boolean {
  if (unsavedPreference !== undefined) return unsavedPreference;
  try {
    return window.localStorage.getItem(NEXT_MESSAGE_SUGGESTIONS_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function writeNextMessageSuggestions(suggest: boolean): void {
  try {
    window.localStorage.setItem(NEXT_MESSAGE_SUGGESTIONS_STORAGE_KEY, String(suggest));
    unsavedPreference = undefined;
  } catch {
    unsavedPreference = suggest;
  }
}

const [nextMessageSuggestions, setNextMessageSuggestionsSignal] = createSignal(readNextMessageSuggestions());

function readStorageIntoSignal(event: StorageEvent): void {
  if (event.key !== null && event.key !== NEXT_MESSAGE_SUGGESTIONS_STORAGE_KEY) return;
  setNextMessageSuggestionsSignal(readNextMessageSuggestions());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", readStorageIntoSignal);
  import.meta.hot?.dispose(() => {
    window.removeEventListener("storage", readStorageIntoSignal);
  });
}

export function useNextMessageSuggestions(): () => boolean {
  return nextMessageSuggestions;
}

export function setNextMessageSuggestions(suggest: boolean): void {
  writeNextMessageSuggestions(suggest);
  setNextMessageSuggestionsSignal(suggest);
}
