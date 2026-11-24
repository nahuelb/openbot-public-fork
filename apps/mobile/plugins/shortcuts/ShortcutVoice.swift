import AppIntents
import Foundation

#if canImport(OpenBotShortcuts)
  internal import OpenBotShortcuts
#endif

enum ShortcutVoiceMode: String, AppEnum {
  case dictation
  case conversation

  static let typeDisplayRepresentation: TypeDisplayRepresentation = "Voice"
  static let caseDisplayRepresentations: [ShortcutVoiceMode: DisplayRepresentation] = [
    .dictation: "Dictation",
    .conversation: "Voice conversation",
  ]
}

@available(iOS 26.0, *)
struct TalkToAgentIntent: AppIntent {
  static let title: LocalizedStringResource = "Talk to Agent"
  static let description = IntentDescription(
    "Opens the chat of the agent that you chose in OpenBot Settings > Shortcuts and starts to listen."
  )
  static let supportedModes: IntentModes = .foreground(.immediate)

  @Parameter(title: "Voice", default: .dictation)
  var mode: ShortcutVoiceMode

  static var parameterSummary: some ParameterSummary {
    Summary("Talk to my agent with \(\.$mode)")
  }

  func perform() async throws -> some IntentResult {
    let directory = ShortcutDirectory.read()
    var payload = ["screen": "home"]
    if let agent = directory?.agent {
      payload = ["screen": "chat", "agentId": agent.id, "serverId": agent.serverId, "voice": mode.rawValue]
    } else if directory != nil {
      payload = ["screen": "settings"]
    }
    ShortcutBridge.shared.open(shortcutPayload(payload))
    return .result()
  }
}
