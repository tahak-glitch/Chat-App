import { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import type { Message } from '@/types';
import { uploadFile } from '@/services/upload';
import { haptics } from '@/utils/haptics';

interface MessageInputProps {
  onSend: (payload: { type: 'TEXT' | 'IMAGE'; content?: string; mediaUrl?: string; mediaType?: string; replyToId?: string }) => Promise<void>;
  replyTo: Message | null;
  onCancelReply: () => void;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

export function MessageInput({
  onSend,
  replyTo,
  onCancelReply,
  onTyping,
  disabled,
}: MessageInputProps) {
  const [text, setText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const typingRef = useRef(false);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleTextChange = (value: string) => {
    setText(value);
    if (!typingRef.current && value.length > 0) {
      typingRef.current = true;
      onTyping(true);
    }
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      typingRef.current = false;
      onTyping(false);
    }, 2000);
  };

  const handleSend = useCallback(async () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;

    onTyping(false);
    typingRef.current = false;
    setText('');
    haptics.light();

    await onSend({
      type: 'TEXT',
      content: trimmed,
      replyToId: replyTo?.id,
    });
  }, [text, disabled, onSend, onTyping, replyTo]);

  const handleImagePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    setIsUploading(true);
    try {
      const fileName = asset.fileName ?? `image-${Date.now()}.jpg`;
      const contentType = asset.mimeType ?? 'image/jpeg';
      const publicUrl = await uploadFile(asset.uri, fileName, contentType, 'images');

      haptics.light();
      await onSend({
        type: 'IMAGE',
        mediaUrl: publicUrl,
        mediaType: contentType,
        replyToId: replyTo?.id,
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {replyTo && (
        <View className="flex-row items-center px-4 py-2 bg-gray-50 dark:bg-gray-900 border-t border-border-light dark:border-border-dark">
          <View className="flex-1 border-l-2 border-primary-500 pl-2">
            <Text className="text-xs font-semibold text-primary-600">
              Replying to {replyTo.sender?.name ?? 'User'}
            </Text>
            <Text className="text-sm text-text-secondary-light" numberOfLines={1}>
              {replyTo.content ?? 'Media'}
            </Text>
          </View>
          <Pressable onPress={onCancelReply} hitSlop={8}>
            <Ionicons name="close" size={20} color="#94A3B8" />
          </Pressable>
        </View>
      )}

      <View className="flex-row items-end px-3 py-2 border-t border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <Pressable onPress={handleImagePick} disabled={isUploading || disabled} className="p-2">
          {isUploading ? (
            <ActivityIndicator size="small" color="#4F46E5" />
          ) : (
            <Ionicons name="image-outline" size={24} color="#4F46E5" />
          )}
        </Pressable>

        <TextInput
          value={text}
          onChangeText={handleTextChange}
          placeholder="Type a message..."
          placeholderTextColor="#94A3B8"
          multiline
          maxLength={5000}
          editable={!disabled}
          className="flex-1 max-h-24 mx-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-2xl text-text-primary-light dark:text-text-primary-dark"
        />

        <Pressable
          onPress={handleSend}
          disabled={!text.trim() || disabled}
          className={`p-2 rounded-full ${text.trim() ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`}
        >
          <Ionicons name="send" size={20} color={text.trim() ? '#fff' : '#94A3B8'} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
