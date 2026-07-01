import { View, Text, Image, Pressable, Modal, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { formatRelativeTime } from '@/utils/format';
import type { Message } from '@/types';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showSender?: boolean;
  onReply: (message: Message) => void;
  onEdit: (message: Message) => void;
  onDelete: (message: Message, forEveryone: boolean) => void;
  onReport: (message: Message) => void;
}

export function MessageBubble({
  message,
  isOwn,
  showSender = false,
  onReply,
  onEdit,
  onDelete,
  onReport,
}: MessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(message.content ?? '');

  const isDeleted = message.isDeleted || message.deletedForEveryone;

  const statusIcon = () => {
    if (!isOwn) return null;
    if (message.status === 'READ') return <Ionicons name="checkmark-done" size={14} color="#3B82F6" />;
    if (message.status === 'DELIVERED') return <Ionicons name="checkmark-done" size={14} color="#94A3B8" />;
    return <Ionicons name="checkmark" size={14} color="#94A3B8" />;
  };

  const handleLongPress = () => {
    if (isDeleted) return;
    setShowActions(true);
  };

  const renderContent = () => {
    if (isDeleted) {
      return (
        <Text className="italic text-text-secondary-light dark:text-text-secondary-dark text-sm">
          {message.deletedForEveryone ? 'This message was deleted' : 'You deleted this message'}
        </Text>
      );
    }

    if (message.type === 'IMAGE' && message.mediaUrl) {
      return <Image source={{ uri: message.mediaUrl }} className="w-48 h-48 rounded-lg" resizeMode="cover" />;
    }

    return (
      <Text className={`text-base ${isOwn ? 'text-white' : 'text-text-primary-light dark:text-text-primary-dark'}`}>
        {message.content}
      </Text>
    );
  };

  return (
    <>
      <Pressable
        onLongPress={handleLongPress}
        className={`mb-2 max-w-[80%] ${isOwn ? 'self-end' : 'self-start'}`}
      >
        {message.replyTo && !isDeleted && (
          <View className={`px-3 py-1.5 rounded-t-lg border-l-2 border-primary-500 ${isOwn ? 'bg-primary-700' : 'bg-gray-100 dark:bg-gray-800'}`}>
            <Text className={`text-xs font-semibold ${isOwn ? 'text-primary-200' : 'text-primary-600'}`}>
              {message.replyTo.sender?.name ?? 'User'}
            </Text>
            <Text className={`text-xs ${isOwn ? 'text-primary-100' : 'text-text-secondary-light'}`} numberOfLines={1}>
              {message.replyTo.content ?? 'Media'}
            </Text>
          </View>
        )}
        <View
          className={`px-4 py-2.5 rounded-2xl ${
            isOwn
              ? 'bg-primary-600 rounded-br-sm'
              : 'bg-gray-100 dark:bg-gray-800 rounded-bl-sm'
          }`}
        >
          {showSender && !isOwn && message.sender && (
            <Text className="text-xs font-semibold text-primary-600 mb-1">
              {message.sender.name}
            </Text>
          )}
          {renderContent()}
          <View className="flex-row items-center justify-end mt-1 gap-1">
            {message.isEdited && (
              <Text className={`text-xs ${isOwn ? 'text-primary-200' : 'text-text-secondary-light'}`}>edited</Text>
            )}
            <Text className={`text-xs ${isOwn ? 'text-primary-200' : 'text-text-secondary-light'}`}>
              {formatRelativeTime(message.createdAt)}
            </Text>
            {statusIcon()}
          </View>
        </View>
      </Pressable>

      <Modal visible={showActions} transparent animationType="fade" onRequestClose={() => setShowActions(false)}>
        <Pressable className="flex-1 bg-black/40 justify-end" onPress={() => setShowActions(false)}>
          <View className="bg-surface-light dark:bg-surface-dark rounded-t-2xl p-4">
            <Pressable className="py-3" onPress={() => { setShowActions(false); onReply(message); }}>
              <Text className="text-base text-text-primary-light dark:text-text-primary-dark">Reply</Text>
            </Pressable>
            {isOwn && message.type === 'TEXT' && (
              <Pressable className="py-3" onPress={() => { setShowActions(false); setEditing(true); }}>
                <Text className="text-base text-text-primary-light dark:text-text-primary-dark">Edit</Text>
              </Pressable>
            )}
            {isOwn && (
              <Pressable
                className="py-3"
                onPress={() => {
                  setShowActions(false);
                  Alert.alert('Delete message', 'Delete for everyone?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete for me', onPress: () => onDelete(message, false) },
                    { text: 'Delete for everyone', style: 'destructive', onPress: () => onDelete(message, true) },
                  ]);
                }}
              >
                <Text className="text-base text-error">Delete</Text>
              </Pressable>
            )}
            {!isOwn && (
              <Pressable className="py-3" onPress={() => { setShowActions(false); onReport(message); }}>
                <Text className="text-base text-error">Report</Text>
              </Pressable>
            )}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={editing} transparent animationType="slide" onRequestClose={() => setEditing(false)}>
        <View className="flex-1 justify-center px-6 bg-black/40">
          <View className="bg-surface-light dark:bg-surface-dark rounded-card p-4">
            <Text className="font-semibold text-lg mb-3">Edit message</Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              className="bg-gray-100 dark:bg-gray-800 rounded-input p-3 min-h-[80px] text-text-primary-light dark:text-text-primary-dark"
            />
            <View className="flex-row gap-3 mt-4">
              <Pressable className="flex-1 py-3 items-center" onPress={() => setEditing(false)}>
                <Text className="text-text-secondary-light">Cancel</Text>
              </Pressable>
              <Pressable
                className="flex-1 py-3 items-center bg-primary-600 rounded-button"
                onPress={() => {
                  onEdit({ ...message, content: editText });
                  setEditing(false);
                }}
              >
                <Text className="text-white font-semibold">Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
