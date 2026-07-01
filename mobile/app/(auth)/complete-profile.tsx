import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { Button, Input, ErrorBanner, Card } from '@/components/ui';
import { useAuth } from '@/providers/AuthProvider';
import { updateProfile } from '@/services/auth';
import { fetchSocieties, type SocietyOption } from '@/services/society';

export default function CompleteProfileScreen() {
  const { user, refreshProfile, setAuthResult } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [apartmentNumber, setApartmentNumber] = useState(user?.apartmentNumber ?? '');
  const [societies, setSocieties] = useState<SocietyOption[]>([]);
  const [selectedSocietyId, setSelectedSocietyId] = useState<string | null>(
    user?.societyId ?? null,
  );
  const [loadingSocieties, setLoadingSocieties] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchSocieties()
      .then(setSocieties)
      .catch(() => setError('Failed to load societies'))
      .finally(() => setLoadingSocieties(false));
  }, []);

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) errors.name = 'Name is required';
    if (!selectedSocietyId) errors.society = 'Select your society';
    if (!apartmentNumber.trim()) errors.apartment = 'Apartment number is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    setError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const profile = await updateProfile({
        name: name.trim(),
        societyId: selectedSocietyId,
        apartmentNumber: apartmentNumber.trim(),
      });
      await refreshProfile();
      setAuthResult({
        user: { ...user!, name: profile.name, societyId: profile.societyId, society: profile.society },
        profile,
        needsProfileSetup: false,
        needsEmailVerification: !profile.isEmailVerified,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader
            title="Complete your profile"
            subtitle="Tell us about your residence so we can connect you to your society."
          />

          {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

          <View className="bg-surface-light dark:bg-surface-dark rounded-card p-6 border border-border-light dark:border-border-dark">
            <Input
              label="Full name"
              placeholder="John Doe"
              value={name}
              onChangeText={setName}
              error={fieldErrors.name}
            />
            <Input
              label="Apartment / Flat number"
              placeholder="A-1204"
              value={apartmentNumber}
              onChangeText={setApartmentNumber}
              error={fieldErrors.apartment}
            />

            <Text className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark mb-2">
              Your society
            </Text>
            <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-3">
              Membership is reviewed by society admins before group access is granted.
            </Text>
            {fieldErrors.society && (
              <Text className="text-error text-sm mb-2">{fieldErrors.society}</Text>
            )}

            {loadingSocieties ? (
              <ActivityIndicator className="py-4" color="#4F46E5" />
            ) : societies.length === 0 ? (
              <Card padding="md">
                <Text className="text-text-secondary-light dark:text-text-secondary-dark text-center">
                  No societies available yet. Contact your admin.
                </Text>
              </Card>
            ) : (
              <View className="gap-2 mb-4">
                {societies.map((society) => (
                  <Pressable
                    key={society.id}
                    onPress={() => setSelectedSocietyId(society.id)}
                    className={`p-4 rounded-button border ${
                      selectedSocietyId === society.id
                        ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-border-light dark:border-border-dark'
                    }`}
                  >
                    <Text className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                      {society.name}
                    </Text>
                    {(society.city || society.state) && (
                      <Text className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
                        {[society.city, society.state].filter(Boolean).join(', ')}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>
            )}

            <Button title="Continue" onPress={handleSubmit} loading={isSubmitting} fullWidth />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
