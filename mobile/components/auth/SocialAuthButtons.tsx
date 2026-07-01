import { View, Text, Pressable, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SocialAuthButtonsProps {
  onGooglePress: () => void;
  onApplePress: () => void;
  onPhonePress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export function SocialAuthButtons({
  onGooglePress,
  onApplePress,
  onPhonePress,
  loading = false,
  disabled = false,
}: SocialAuthButtonsProps) {
  const isDisabled = disabled || loading;

  return (
    <View className="gap-3">
      <Pressable
        onPress={onGooglePress}
        disabled={isDisabled}
        className={`flex-row items-center justify-center py-3.5 px-4 rounded-button border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark ${isDisabled ? 'opacity-50' : 'active:opacity-80'}`}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#4F46E5" />
        ) : (
          <>
            <Ionicons name="logo-google" size={20} color="#DB4437" />
            <Text className="ml-3 font-semibold text-text-primary-light dark:text-text-primary-dark">
              Continue with Google
            </Text>
          </>
        )}
      </Pressable>

      {Platform.OS === 'ios' && (
        <Pressable
          onPress={onApplePress}
          disabled={isDisabled}
          className={`flex-row items-center justify-center py-3.5 px-4 rounded-button bg-black dark:bg-white ${isDisabled ? 'opacity-50' : 'active:opacity-80'}`}
        >
          <Ionicons name="logo-apple" size={20} color={Platform.OS === 'ios' ? '#fff' : '#000'} />
          <Text className="ml-3 font-semibold text-white dark:text-black">
            Continue with Apple
          </Text>
        </Pressable>
      )}

      <Pressable
        onPress={onPhonePress}
        disabled={isDisabled}
        className={`flex-row items-center justify-center py-3.5 px-4 rounded-button border border-primary-600 ${isDisabled ? 'opacity-50' : 'active:opacity-80'}`}
      >
        <Ionicons name="call-outline" size={20} color="#4F46E5" />
        <Text className="ml-3 font-semibold text-primary-600">
          Continue with Phone
        </Text>
      </Pressable>
    </View>
  );
}
