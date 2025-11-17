import { generateAPIUrl } from '@/utils';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { fetch as expoFetch } from 'expo/fetch';
import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, AvatarFallback } from '@/components/nativewindui/Avatar';
import { Text } from '@/components/nativewindui/Text';
import { useColorScheme } from '@/lib/useColorScheme';

export default function ChatScreen() {
  const [input, setInput] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);
  const { colors } = useColorScheme();

  const { messages, error, sendMessage, isLoading } = useChat({
    transport: new DefaultChatTransport({
      fetch: expoFetch as unknown as typeof globalThis.fetch,
      api: generateAPIUrl('/api/chat'),
    }),
    onError: (err) => console.error(err),
  });

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage({ text: input });
    setInput('');
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <View className="items-center gap-3">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
            <Ionicons name="alert-circle" size={32} color={colors.destructive} />
          </View>
          <Text variant="heading" className="text-center">
            Something went wrong
          </Text>
          <Text variant="subhead" color="secondary" className="text-center">
            {error.message}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View className="border-b border-border bg-card px-4 pb-3 pt-2">
          <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
              <Ionicons name="sparkles" size={20} color="white" />
            </View>
            <View className="flex-1">
              <Text variant="heading">GPT-5.1</Text>
              <Text variant="footnote" color="secondary">
                OpenAI's most intelligent model
              </Text>
            </View>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          className="flex-1 px-4"
          contentContainerStyle={{ paddingVertical: 20, paddingBottom: 12 }}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
        >
          {messages.length === 0 && (
            <View className="flex-1 items-center justify-center gap-6 py-20">
              <View className="h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 dark:from-blue-500/20 dark:to-purple-600/20">
                <Ionicons name="chatbubbles" size={48} color={colors.primary} />
              </View>
              <View className="gap-2">
                <Text variant="title2" className="text-center font-semibold">
                  Start a conversation
                </Text>
                <Text variant="subhead" color="secondary" className="max-w-xs text-center">
                  Ask me anything. I'm powered by GPT-5.1, OpenAI's most advanced model.
                </Text>
              </View>

              {/* Suggestions */}
              <View className="mt-4 gap-2">
                {[
                  { icon: 'code-slash', text: 'Help me debug code' },
                  { icon: 'bulb', text: 'Explain a concept' },
                  { icon: 'create', text: 'Write something creative' },
                ].map((suggestion, idx) => (
                  <Pressable
                    key={idx}
                    onPress={() => setInput(suggestion.text)}
                    className="active:opacity-70"
                  >
                    <View className="flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                      <Ionicons name={suggestion.icon as any} size={18} color={colors.primary} />
                      <Text variant="callout" color="secondary">
                        {suggestion.text}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {messages.map((m, index) => {
            const isUser = m.role === 'user';

            return (
              <View key={m.id} className="mb-6">
                <View className={`flex-row gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                  {/* Avatar */}
                  {!isUser && (
                    <Avatar className="h-8 w-8 bg-gradient-to-br from-blue-500 to-purple-600">
                      <AvatarFallback>
                        <Ionicons name="sparkles" size={16} color="white" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  {isUser && (
                    <Avatar className="h-8 w-8 bg-blue-500">
                      <AvatarFallback>
                        <Ionicons name="person" size={16} color="white" />
                      </AvatarFallback>
                    </Avatar>
                  )}

                  {/* Message bubble */}
                  <View className="max-w-[75%] flex-1">
                    <View
                      className={`rounded-3xl px-4 py-3 ${
                        isUser
                          ? 'bg-blue-500 dark:bg-blue-600'
                          : 'bg-card border border-border'
                      }`}
                      style={{
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 3,
                        elevation: 1,
                      }}
                    >
                      {m.parts.map((part, idx) => {
                        switch (part.type) {
                          case 'text':
                            return (
                              <Text
                                key={`${m.id}-${idx}`}
                                variant="callout"
                                className={`leading-6 ${
                                  isUser ? 'text-white' : 'text-foreground'
                                }`}
                              >
                                {part.text}
                              </Text>
                            );
                          default:
                            return null;
                        }
                      })}
                    </View>

                    {/* Timestamp */}
                    <Text
                      variant="caption2"
                      color="tertiary"
                      className={`mt-1.5 px-1 ${isUser ? 'text-right' : ''}`}
                    >
                      {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}

          {/* Loading indicator */}
          {isLoading && (
            <View className="mb-6 flex-row gap-3">
              <Avatar className="h-8 w-8 bg-gradient-to-br from-blue-500 to-purple-600">
                <AvatarFallback>
                  <Ionicons name="sparkles" size={16} color="white" />
                </AvatarFallback>
              </Avatar>
              <View className="rounded-3xl border border-border bg-card px-4 py-3">
                <View className="flex-row gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <View
                      key={i}
                      className="h-2 w-2 rounded-full bg-muted-foreground/40"
                      style={{
                        opacity: 0.4 + (i * 0.2),
                      }}
                    />
                  ))}
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input bar */}
        <View className="border-t border-border bg-card px-4 pb-safe pt-3">
          <View className="flex-row items-end gap-2">
            <View className="flex-1 rounded-3xl border border-border bg-muted/30 px-4 py-2">
              <TextInput
                className="max-h-24 min-h-[40px] text-base text-foreground"
                placeholder="Message GPT-5.1..."
                placeholderTextColor={colors.grey3}
                value={input}
                onChangeText={setInput}
                onSubmitEditing={handleSend}
                returnKeyType="send"
                multiline
                maxLength={2000}
                editable={!isLoading}
              />
            </View>

            <Pressable
              onPress={handleSend}
              disabled={!input.trim() || isLoading}
              className="active:opacity-70"
            >
              <View
                className={`h-11 w-11 items-center justify-center rounded-full ${
                  input.trim() && !isLoading
                    ? 'bg-blue-500 dark:bg-blue-600'
                    : 'bg-muted'
                }`}
              >
                <Ionicons
                  name="arrow-up"
                  size={22}
                  color={input.trim() && !isLoading ? 'white' : colors.grey3}
                />
              </View>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
