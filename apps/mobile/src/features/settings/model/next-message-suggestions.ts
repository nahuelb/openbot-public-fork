import { switchPreference } from "./secure-preference";

const nextMessageSuggestions = switchPreference("openbot.mobile.nextMessageSuggestions.v1", false);

export const useNextMessageSuggestionsPreference = nextMessageSuggestions.store;
export const saveNextMessageSuggestionsPreference = nextMessageSuggestions.save;
export const loadNextMessageSuggestionsPreference = nextMessageSuggestions.load;
