import { useSignIn } from '@clerk/clerk-expo';
import { Stack, router } from 'expo-router';
import * as React from 'react';
import { Platform, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/AppLogo';
import { AlertAnchor } from '@/components/nativewindui/Alert';
import type { AlertMethods } from '@/components/nativewindui/Alert/types';
import { Button } from '@/components/nativewindui/Button';
import { Form, FormItem, FormSection } from '@/components/nativewindui/Form';
import { Text } from '@/components/nativewindui/Text';
import { TextField } from '@/components/nativewindui/TextField';

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const alertRef = React.useRef<AlertMethods>(null);
  const [email, setEmail] = React.useState('');
  const [statusMessage, setStatusMessage] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const { signIn, isLoaded } = useSignIn();

  const submitReset = async () => {
    if (!email) {
      alertRef.current?.alert({
        title: 'Email required',
        message: 'Enter the email associated with your account',
        buttons: [{ text: 'OK' }],
      });
      return;
    }
    if (!isLoaded || submitting) {
      return;
    }
    setSubmitting(true);
    try {
      await signIn?.create({
        strategy: 'reset_password_email_code',
        identifier: email,
      });
      setStatusMessage('Check your email for a reset link.');
    } catch (error) {
      setStatusMessage('Unable to send reset instructions.');
      console.error('Reset password error', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="ios:bg-card flex-1" style={{ paddingBottom: insets.bottom }}>
      <Stack.Screen
        options={{
          title: 'Forgot Password',
          headerShadowVisible: false,
        }}
      />
      <KeyboardAwareScrollView
        bottomOffset={Platform.select({ ios: 8 })}
        bounces={false}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="ios:pt-12 pt-20">
        <View className="ios:px-12 flex-1 px-8">
          <View className="items-center pb-1">
            <AppLogo size={Platform.select({ ios: 64, default: 48 }) ?? 48} />
            <Text variant="title1" className="ios:font-bold pb-1 pt-4 text-center">
              {Platform.select({ ios: 'What&apos;s your email?', default: 'Forgot password' })}
            </Text>
            {Platform.OS !== 'ios' && (
              <Text className="ios:text-sm text-center text-muted-foreground">
                What&apos;s your email?
              </Text>
            )}
          </View>
          <View className="ios:pt-4 pt-6">
            <Form className="gap-2">
              <FormSection className="ios:bg-background">
                <FormItem>
                  <TextField
                    placeholder={Platform.select({ ios: 'Email', default: '' })}
                    label={Platform.select({ ios: undefined, default: 'Email' })}
                    onChangeText={setEmail}
                    onSubmitEditing={submitReset}
                    submitBehavior="submit"
                    autoFocus
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    returnKeyType="send"
                  />
                </FormItem>
              </FormSection>
            </Form>
            {statusMessage ? (
              <Text className="pt-4 text-center text-sm text-muted-foreground">
                {statusMessage}
              </Text>
            ) : null}
          </View>
        </View>
      </KeyboardAwareScrollView>
      <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
        {Platform.OS === 'ios' ? (
          <View className=" px-12 py-4">
            <Button size="lg" onPress={submitReset} disabled={submitting}>
              <Text>{submitting ? 'Sending…' : 'Send reset link'}</Text>
            </Button>
          </View>
        ) : (
          <View className="flex-row justify-between py-4 pl-6 pr-8">
            <Button
              variant="plain"
              className="px-2"
              onPress={() => {
                router.replace('/auth/(create-account)');
              }}>
              <Text className="text-sm text-primary">Create Account</Text>
            </Button>
            <Button onPress={submitReset} disabled={submitting}>
              <Text className="text-sm">{submitting ? 'Sending…' : 'Submit'}</Text>
            </Button>
          </View>
        )}
      </KeyboardStickyView>
      <AlertAnchor ref={alertRef} />
    </View>
  );
}
