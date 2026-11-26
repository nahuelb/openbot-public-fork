import { Typography } from "heroui-native";
import { useThemeColor } from "heroui-native/hooks";
import Sparkles from "lucide-react-native/icons/sparkles";
import X from "lucide-react-native/icons/x";
import { View, type ViewStyle } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { haptics } from "@/shared/lib/haptics";
import { useReducedMotion } from "@/shared/lib/motion";
import { useText } from "@/shared/lib/text";
import { ChatGlassButton } from "./chat-glass-icon-button";

const CAPSULE_HEIGHT = 40;
const PRESENCE_MS = 200;

export function ChatNextMessageSuggestion({
  text,
  liquidGlassAvailable,
  fallbackBackground,
  onUse,
  onDismiss,
}: {
  text: string;
  liquidGlassAvailable: boolean;
  fallbackBackground: ViewStyle["backgroundColor"];
  onUse: (text: string) => void;
  onDismiss: () => void;
}) {
  const { t } = useText();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const muted = String(useThemeColor("muted"));
  return (
    <Animated.View
      entering={reducedMotion ? undefined : FadeIn.duration(PRESENCE_MS)}
      exiting={reducedMotion ? undefined : FadeOut.duration(PRESENCE_MS)}
      className="flex-row items-center gap-2 pb-2"
      style={{ paddingLeft: insets.left + 16, paddingRight: insets.right + 16 }}
    >
      <View className="min-w-0 flex-1">
        <ChatGlassButton
          accessibilityLabel={t("mobile.chat.nextMessage.use", { text })}
          className="h-10 flex-row items-center gap-2 px-3.5"
          fallbackBackground={fallbackBackground}
          height={CAPSULE_HEIGHT}
          liquidGlassAvailable={liquidGlassAvailable}
          onPress={() => {
            void haptics.selection();
            onUse(text);
          }}
        >
          <Sparkles color={muted} size={16} />
          <Typography.Paragraph type="body-sm" numberOfLines={1} className="min-w-0 flex-1">
            {text}
          </Typography.Paragraph>
        </ChatGlassButton>
      </View>
      <ChatGlassButton
        accessibilityLabel={t("mobile.chat.nextMessage.hide")}
        fallbackBackground={fallbackBackground}
        height={CAPSULE_HEIGHT}
        width={CAPSULE_HEIGHT}
        liquidGlassAvailable={liquidGlassAvailable}
        onPress={() => {
          void haptics.selection();
          onDismiss();
        }}
      >
        <X color={muted} size={16} />
      </ChatGlassButton>
    </Animated.View>
  );
}
