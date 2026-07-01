import { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';
import { SocialDivider } from '@/components/auth/SocialDivider';
import { Button, Input, ErrorBanner } from '@/components/ui';
import { useAuthActions } from '@/hooks/useAuthActions';
import { isValidEmail, isValidPassword } from '@/utils/validation';

export default function SignupScreen() {
  const router = useRouter();
  const { signup, loginWithGoogle, loginWithApple, isSubmitting, error, clearError } =
    useAuthActions();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
    if (!email.trim()) errors.email = 'Email is required';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email';
    if (!isValidPassword(password)) errors.password = 'Password must be at least 8 characters';
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignup = async () => {
    clearError();
    if (!validate()) return;

    const result = await signup({
      name: name.trim(),
      email: email.trim(),
      password,
    });

    if (result?.needsEmailVerification) {
      router.push({ pathname: '/(auth)/verify-email', params: { email: email.trim() } });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader title="Create account" subtitle="Join your society community." />

          {error && <ErrorBanner message={error} onDismiss={clearError} />}

          <View className="bg-surface-light dark:bg-surface-dark rounded-card p-6 border border-border-light dark:border-border-dark">
            <Input
              label="Full name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
              autoComplete="name"
              error={fieldErrors.name}
            />
            <Input
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={fieldErrors.email}
            />
            <Input
              label="Password"
              placeholder="Min. 8 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={fieldErrors.password}
            />
            <Input
              label="Confirm password"
              placeholder="Repeat password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              error={fieldErrors.confirmPassword}
            />

            <Button title="Create account" onPress={handleSignup} loading={isSubmitting} fullWidth />

            <SocialDivider />

            <SocialAuthButtons
              onGooglePress={() => loginWithGoogle()}
              onApplePress={() => loginWithApple()}
              onPhonePress={() => router.push('/(auth)/phone-otp')}
              loading={isSubmitting}
            />
          </View>

          <View className="mt-6 items-center">
            <Text className="text-text-secondary-light dark:text-text-secondary-dark">
              Already have an account?{' '}
              <Link href="/(auth)/login" asChild>
                <Pressable>
                  <Text className="text-primary-600 font-semibold">Sign in</Text>
                </Pressable>
              </Link>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
