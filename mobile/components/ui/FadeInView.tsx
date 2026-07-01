import { type ReactNode } from 'react';
import { type ViewStyle } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';

interface FadeInViewProps {
  children: ReactNode;
  index?: number;
  className?: string;
  style?: ViewStyle;
  direction?: 'down' | 'none';
}

export function FadeInView({
  children,
  index = 0,
  className,
  style,
  direction = 'down',
}: FadeInViewProps) {
  const delay = Math.min(index * 45, 250);
  const entering =
    direction === 'down'
      ? FadeInDown.delay(delay).duration(320).springify().damping(18)
      : FadeIn.delay(delay).duration(280);

  return (
    <Animated.View entering={entering} className={className} style={style}>
      {children}
    </Animated.View>
  );
}
