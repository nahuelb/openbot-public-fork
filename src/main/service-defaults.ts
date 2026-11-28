export function applyBuildServiceDefaults(environment: NodeJS.ProcessEnv): void {
  if (environment.OPENBOT_AUTH_API_URL || !__OPENBOT_DEFAULT_AUTH_API_URL__) return;
  environment.OPENBOT_AUTH_API_URL = __OPENBOT_DEFAULT_AUTH_API_URL__;
  if (!environment.OPENBOT_REMOTE_SIGNAL_URL && __OPENBOT_DEFAULT_REMOTE_SIGNAL_URL__) {
    environment.OPENBOT_REMOTE_SIGNAL_URL = __OPENBOT_DEFAULT_REMOTE_SIGNAL_URL__;
  }
}
