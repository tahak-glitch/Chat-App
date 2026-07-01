import { useState } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { Button, Input, ErrorBanner } from '@/components/ui';
import { useAuthActions } from '@/hooks/useAuthActions';
import { formatPhoneE164, isValidPhone } from '@/utils/validation';

type Step = 'phone' | 'otp';

export default function PhoneOtpScreen() {
  const router = useRouter();
  const { sendOtp, verifyOtp, isSubmitting, error, clearError } = useAuthActions();

  const [step, setStep] = useState<Step>('phone');
  const [countryCode, setCountryCode] = useState('91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();

  const handleSendOtp = async () => {
    clearError();
    const formatted = formatPhoneE164(countryCode, phoneNumber);
    if (!isValidPhone(formatted)) {
      setFieldError('Enter a valid phone number');
      return;
    }
    setFieldError(undefined);

    const result = await sendOtp(formatted);
    if (result !== null) {
      setPhone(formatted);
      setStep('otp');
    }
  };

  const handleVerifyOtp = async () => {
    clearError();
    if (otp.length < 6) {
      setFieldError('Enter the 6-digit code');
      return;
    }
    setFieldError(undefined);
    await verifyOtp(phone, otp);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()} className="mb-4">
            <Text className="text-primary-600 font-medium">← Back</Text>
          </Pressable>

          <AuthHeader
            title={step === 'phone' ? 'Phone sign in' : 'Enter verification code'}
            subtitle={
              step === 'phone'
                ? 'We will send a one-time code via SMS.'
                : `Code sent to ${phone}`
            }
          />

          {error && <ErrorBanner message={error} onDismiss={clearError} />}

          <View className="bg-surface-light dark:bg-surface-dark rounded-card p-6 border border-border-light dark:border-border-dark">
            {step === 'phone' ? (
              <>
                <View className="flex-row gap-3">
                  <View className="w-20">
                    <Input
                      label="Code"
                      placeholder="91"
                      value={countryCode}
                      onChangeText={setCountryCode}
                      keyboardType="phone-pad"
                      maxLength={3}
                    />
                  </View>
                  <View className="flex-1">
                    <Input
                      label="Phone number"
                      placeholder="9876543210"
                      value={phoneNumber}
                      onChangeText={setPhoneNumber}
                      keyboardType="phone-pad"
                      error={fieldError}
                    />
                  </View>
                </View>
                <Button title="Send code" onPress={handleSendOtp} loading={isSubmitting} fullWidth />
              </>
            ) : (
              <>
                <Input
                  label="Verification code"
                  placeholder="123456"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                  error={fieldError}
                />
                <Button title="Verify & sign in" onPress={handleVerifyOtp} loading={isSubmitting} fullWidth />
                <View className="mt-3">
                  <Button
                    title="Change number"
                    variant="ghost"
                    onPress={() => { setStep('phone'); setOtp(''); }}
                    fullWidth
                  />
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
