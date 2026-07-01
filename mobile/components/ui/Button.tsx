import { View, Text, Pressable, ActivityIndicator, type PressableProps } from 'react-native';
import { triggerHaptic } from '@/utils/haptics';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends PressableProps {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  haptic?: 'light' | 'medium' | 'success' | false;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 active:bg-primary-700',
  secondary: 'bg-gray-100 dark:bg-gray-800 active:bg-gray-200',
  outline: 'border border-primary-600 bg-transparent',
  ghost: 'bg-transparent',
  danger: 'bg-error active:opacity-80',
};

const textVariantStyles: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-text-primary-light dark:text-text-primary-dark',
  outline: 'text-primary-600',
  ghost: 'text-primary-600',
  danger: 'text-white',
};

const sizeStyles: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: 'px-3 py-2', text: 'text-sm' },
  md: { container: 'px-5 py-3', text: 'text-base' },
  lg: { container: 'px-6 py-4', text: 'text-lg' },
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  icon,
  disabled,
  className,
  haptic,
  onPress,
  ...props
}: ButtonProps & { className?: string }) {
  const isDisabled = disabled || loading;
  const defaultHaptic =
    haptic === undefined
      ? variant === 'primary' || variant === 'danger'
        ? 'medium'
        : 'light'
      : haptic;

  return (
    <Pressable
      disabled={isDisabled}
      onPress={(e) => {
        if (!isDisabled && defaultHaptic !== false) {
          triggerHaptic(defaultHaptic);
        }
        onPress?.(e);
      }}
      className={`
        flex-row items-center justify-center rounded-button
        ${variantStyles[variant]}
        ${sizeStyles[size].container}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-50' : ''}
        ${className ?? ''}
      `}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'danger' ? '#fff' : '#4F46E5'}
          size="small"
        />
      ) : (
        <>
          {icon}
          <Text
            className={`font-semibold ${textVariantStyles[variant]} ${sizeStyles[size].text} ${icon ? 'ml-2' : ''}`}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}
