import { isClerkAPIResponseError, useSignIn } from '@clerk/clerk-expo';
import * as Haptics from 'expo-haptics';
import { Link, Stack, router } from 'expo-router';
import * as React from 'react';
import { Platform, View } from 'react-native';
import {
  KeyboardAwareScrollView,
  KeyboardController,
  KeyboardStickyView,
} from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/AppLogo';
import { AlertAnchor } from '@/components/nativewindui/Alert';
import type { AlertMethods } from '@/components/nativewindui/Alert/types';
import { Button } from '@/components/nativewindui/Button';
import { Form, FormItem, FormSection } from '@/components/nativewindui/Form';
import { Text } from '@/components/nativewindui/Text';
import { TextField } from '@/components/nativewindui/TextField';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [focusedTextField, setFocusedTextField] = React.useState<'email' | 'password' | null>(null);
  const alertRef = React.useRef<AlertMethods>(null);
  const [error, setError] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const { signIn, setActive, isLoaded } = useSignIn();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const notifyError = React.useCallback((message: string) => {
    setError(message);
    Platform.select({
      ios: alertRef.current?.alert({
        title: 'Unable to log in',
        message,
        buttons: [{ text: 'OK' }],
      }),
    });
  }, []);

  async function onSubmit() {
    if (isSubmitting || !isLoaded) {
      return;
    }
    if (!email) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      notifyError('Email is required');
      return;
    }
    if (!password) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      notifyError('Password is required');
      return;
    }
    setIsSubmitting(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      const signInAttempt = await signIn?.create({
        identifier: email,
        password,
      });
      if (signInAttempt?.status === 'complete') {
        await setActive?.({ session: signInAttempt.createdSessionId });
        router.replace('/(tabs)/home');
        return;
      }
      if (signInAttempt?.status === 'needs_second_factor') {
        try {
          await signIn?.prepareSecondFactor({
            strategy: 'email_code',
          });
          router.push({
            pathname: '/otp-screen',
            params: { email },
          });
          return;
        } catch (prepareError) {
          if (isClerkAPIResponseError(prepareError)) {
            notifyError(prepareError.errors[0]?.message ?? 'Unable to send verification code');
            return;
          }
          notifyError('Unable to send verification code');
          return;
        }
      }
      notifyError('Additional steps are required to finish signing in.');
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        notifyError(err.errors[0]?.message ?? 'Unable to sign in');
        return;
      }
      notifyError('Unable to sign in');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <View className="ios:bg-card flex-1" style={{ paddingBottom: insets.bottom }}>
        <Stack.Screen
          options={{
            title: 'Log in',
            headerShadowVisible: false,
            headerLeft() {
              return (
                <Button
                  variant="plain"
                  className="ios:px-0"
                  onPressOut={() => {
                    // workaround for https://github.com/expo/expo/issues/29489
                    router.back();
                  }}>
                  <Text className="text-primary">Cancel</Text>
                </Button>
              );
            },
          }}
        />
        <KeyboardAwareScrollView
          bottomOffset={Platform.select({ ios: 175 })}
          bounces={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="ios:pt-12 pt-20">
          <View className="ios:px-12 flex-1 px-8">
            <View className="items-center pb-1">
              <AppLogo size={Platform.select({ ios: 64, default: 48 }) ?? 48} />
              <Text variant="title1" className="ios:font-bold pb-1 pt-4 text-center">
                {Platform.select({ ios: 'Welcome back!', default: 'Log in' })}
              </Text>
              {Platform.OS !== 'ios' && (
                <Text className="ios:text-sm text-muted-foreground text-center">Welcome back!</Text>
              )}
            </View>
            <View className="ios:pt-4 pt-6">
              <Form className="gap-2">
                <FormSection className="ios:bg-background">
                  <FormItem>
                    <TextField
                      onChangeText={(text) => {
                        setEmail(text);
                      }}
                      placeholder={Platform.select({ ios: 'Email', default: '' })}
                      label={Platform.select({ ios: undefined, default: 'Email' })}
                      onSubmitEditing={() => KeyboardController.setFocusTo('next')}
                      submitBehavior="submit"
                      autoFocus
                      onFocus={() => setFocusedTextField('email')}
                      onBlur={() => setFocusedTextField(null)}
                      keyboardType="email-address"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      errorMessage={error.includes('Email') ? error : undefined}
                    />
                  </FormItem>
                  <FormItem>
                    <TextField
                      onChangeText={(text) => {
                        setPassword(text);
                      }}
                      placeholder={Platform.select({ ios: 'Password', default: '' })}
                      label={Platform.select({ ios: undefined, default: 'Password' })}
                      onFocus={() => setFocusedTextField('password')}
                      onBlur={() => setFocusedTextField(null)}
                      secureTextEntry
                      returnKeyType="done"
                      textContentType="password"
                      onSubmitEditing={onSubmit}
                      errorMessage={error.includes('Password') ? error : undefined}
                    />
                  </FormItem>
                </FormSection>
                <View className="flex-row">
                  <Link asChild href="/auth/(login)/forgot-password">
                    <Button size="sm" variant="plain" className="px-0.5">
                      <Text className="text-primary text-sm">Forgot password?</Text>
                    </Button>
                  </Link>
                </View>
              </Form>
            </View>
          </View>
        </KeyboardAwareScrollView>
        <KeyboardStickyView
          offset={{
            closed: 0,
            opened: Platform.select({ ios: insets.bottom + 30, default: insets.bottom }),
          }}>
          {Platform.OS === 'ios' ? (
            <View className=" px-12 py-4">
              <Button size="lg" onPress={onSubmit} disabled={isSubmitting}>
                <Text>{isSubmitting ? 'Please wait…' : 'Continue'}</Text>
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
                <Text className="text-primary px-0.5 text-sm">Create Account</Text>
              </Button>
              <Button
                disabled={isSubmitting}
                onPress={() => {
                  if (focusedTextField === 'email') {
                    KeyboardController.setFocusTo('next');
                    return;
                  }
                  KeyboardController.dismiss();
                  onSubmit();
                }}>
                <Text className="text-sm">
                  {isSubmitting ? 'Please wait…' : focusedTextField === 'email' ? 'Next' : 'Submit'}
                </Text>
              </Button>
            </View>
          )}
        </KeyboardStickyView>
        {Platform.OS === 'ios' && (
          <Button
            variant="plain"
            onPress={() => {
              router.replace('/auth/(create-account)');
            }}>
            <Text className="text-primary text-sm">Create Account</Text>
          </Button>
        )}
      </View>
      <AlertAnchor ref={alertRef} />
    </>
  );
}
