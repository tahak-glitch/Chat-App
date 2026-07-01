import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, ErrorBanner } from '@/components/ui';
import { useJoinByInvite } from '@/hooks/useGroups';

export default function JoinGroupScreen() {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState('');
  const joinByInvite = useJoinByInvite();

  const handleJoin = async () => {
    const code = inviteCode.trim();
    if (code.length < 6) {
      Alert.alert('Invalid code', 'Please enter a valid invite code');
      return;
    }

    try {
      const group = await joinByInvite.mutateAsync(code);
      router.replace(`/group/${group.id}`);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to join group');
    }
  };

  const extractCodeFromLink = (text: string) => {
    const match = text.match(/join\/([a-f0-9]+)/i);
    if (match) setInviteCode(match[1]);
    else setInviteCode(text);
  };

  return (
    <SafeAreaView className="flex-1 bg-background-light dark:bg-background-dark">
      <View className="flex-row items-center px-4 py-3 border-b border-border-light dark:border-border-dark">
        <Pressable onPress={() => router.back()} className="p-1 mr-2">
          <Ionicons name="arrow-back" size={24} color="#4F46E5" />
        </Pressable>
        <Text className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Join a group
        </Text>
      </View>

      <View className="flex-1 px-6 justify-center">
        <View className="items-center mb-8">
          <View className="w-20 h-20 rounded-full bg-primary-50 items-center justify-center mb-4">
            <Ionicons name="qr-code" size={40} color="#4F46E5" />
          </View>
          <Text className="text-lg font-semibold text-text-primary-light dark:text-text-primary-dark text-center">
            Enter invite code or link
          </Text>
          <Text className="text-sm text-text-secondary-light text-center mt-2">
            Ask your group admin for an invite link or scan their QR code
          </Text>
        </View>

        <TextInput
          value={inviteCode}
          onChangeText={extractCodeFromLink}
          placeholder="Paste invite code or link"
          placeholderTextColor="#94A3B8"
          autoCapitalize="none"
          autoCorrect={false}
          className="bg-gray-100 dark:bg-gray-800 rounded-input px-4 py-3.5 text-text-primary-light dark:text-text-primary-dark mb-4"
        />

        <Button
          title="Join group"
          onPress={handleJoin}
          loading={joinByInvite.isPending}
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}
