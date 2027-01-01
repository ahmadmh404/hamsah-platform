import {
  Image,
  StyleSheet,
  type ImageStyle,
  type StyleProp,
} from "react-native";
import { useHamsahTheme } from "@/design/theme";
import { radii } from "@/design/tokens";
import logoSrc from "../../assets/logo.jpg";

/**
 * The brand crest image (assets/logo.jpg), the single place the app imports
 * the logo. Static import instead of `require()`: Metro resolves it the same
 * way, and it satisfies TypeScript and the lint rules.
 */
export interface LogoProps {
  /** Rendered square size in px. */
  readonly size?: number;
  /** Draw the subtle brand border. Defaults to true. */
  readonly bordered?: boolean;
  readonly accessibilityLabel?: string;
  readonly testID?: string;
  readonly style?: StyleProp<ImageStyle>;
}

/**
 * Shared brand crest image (assets/logo.jpg). The Home header and the app
 * loading/error screens both render this one component.
 */
export function Logo({
  size = 48,
  bordered = true,
  accessibilityLabel,
  testID,
  style,
}: LogoProps) {
  const { colors } = useHamsahTheme();
  return (
    <Image
      source={logoSrc}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      style={[
        styles.logo,
        { width: size, height: size },
        bordered && { borderColor: colors.border },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
