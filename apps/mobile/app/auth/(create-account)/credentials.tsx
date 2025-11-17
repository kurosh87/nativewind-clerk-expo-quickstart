import { isClerkAPIResponseError, useSignUp } from '@clerk/clerk-expo';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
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

export default function CredentialsScreen() {
  const insets = useSafeAreaInsets();
  const [focusedTextField, setFocusedTextField] = React.useState<
    'email' | 'password' | 'confirm-password' | null
  >(null);
  const alertRef = React.useRef<AlertMethods>(null);
  const [error, setError] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [pendingVerification, setPendingVerification] = React.useState(false);
  const [code, setCode] = React.useState('');
  const params = useLocalSearchParams<{ firstName?: string; lastName?: string }>();
  const firstName = typeof params.firstName === 'string' ? params.firstName : undefined;
  const lastName = typeof params.lastName === 'string' ? params.lastName : undefined;
  const { signUp, isLoaded, setActive } = useSignUp();

  async function onSubmit() {
    if (!isLoaded || pendingVerification) {
      return;
    }
    if (!email) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      Platform.select({
        ios: alertRef.current?.alert({
          title: 'Email is required',
          message: 'Please enter your email',
          buttons: [{ text: 'OK' }],
        }),
      });
      setError('Email is required');
      return;
    }
    if (!password) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      Platform.select({
        ios: alertRef.current?.alert({
          title: 'Password is required',
          message: 'Please enter your password',
          buttons: [{ text: 'OK' }],
        }),
      });
      setError('Password is required');
      return;
    }
    if (!confirmPassword) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      Platform.select({
        ios: alertRef.current?.alert({
          title: 'Confirm password is required',
          message: 'Please enter your confirm password',
          buttons: [{ text: 'OK' }],
        }),
      });
      setError('Confirm password is required');
      return;
    }
    if (password !== confirmPassword) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid);
      Platform.select({
        ios: alertRef.current?.alert({
          title: 'Passwords do not match',
          message: 'Please enter your confirm password',
          buttons: [{ text: 'OK' }],
        }),
      });
      setError('Passwords do not match');
      return;
    }
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      await signUp?.create({
        emailAddress: email,
        password,
        firstName,
        lastName,
      });
      await signUp?.prepareEmailAddressVerification({
        strategy: 'email_code',
      });
      setPendingVerification(true);
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setError(err.errors[0]?.message ?? 'Unable to sign up');
        return;
      }
      setError('Unable to sign up');
    }
  }

  async function onVerify() {
    if (!isLoaded || !pendingVerification) {
      return;
    }
    if (!code) {
      setError('Verification code is required');
      return;
    }
    try {
      const result = await signUp?.attemptEmailAddressVerification({
        code,
      });
      if (result?.status === 'complete') {
        await setActive?.({ session: result.createdSessionId });
        router.replace('/(tabs)/home');
        return;
      }
      setError('Additional steps are required to complete sign up.');
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        setError(err.errors[0]?.message ?? 'Invalid verification code');
        return;
      }
      setError('Invalid verification code');
    }
  }

  return (
    <>
      <View className="ios:bg-card flex-1" style={{ paddingBottom: insets.bottom }}>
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
                {Platform.select({ ios: 'Set up your credentials', default: 'Create Account' })}
              </Text>
              {Platform.OS !== 'ios' && (
                <Text className="ios:text-sm text-center text-muted-foreground">
                  Set up your credentials
                </Text>
              )}
            </View>
            {pendingVerification ? (
              <View className="ios:pt-4 pt-6">
                <Form className="gap-2">
                  <FormSection className="ios:bg-background">
                    <FormItem>
                      <Text className="text-center text-base text-muted-foreground">
                        Enter the verification code we emailed to {email}.
                      </Text>
                    </FormItem>
                    <FormItem>
                      <TextField
                        onChangeText={setCode}
                        placeholder="Verification code"
                        label={Platform.select({ ios: undefined, default: 'Verification code' })}
                        keyboardType="number-pad"
                        autoFocus
                        returnKeyType="done"
                        onSubmitEditing={onVerify}
                        errorMessage={error.includes('code') ? error : undefined}
                      />
                    </FormItem>
                  </FormSection>
                </Form>
              </View>
            ) : (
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
                        onSubmitEditing={() => KeyboardController.setFocusTo('next')}
                        onFocus={() => setFocusedTextField('password')}
                        onBlur={() => setFocusedTextField(null)}
                        submitBehavior="submit"
                        secureTextEntry
                        returnKeyType="next"
                        textContentType="newPassword"
                        errorMessage={error.includes('Password') ? error : undefined}
                      />
                    </FormItem>
                    <FormItem>
                      <TextField
                        onChangeText={(text) => {
                          setConfirmPassword(text);
                        }}
                        placeholder={Platform.select({ ios: 'Confirm password', default: '' })}
                        label={Platform.select({ ios: undefined, default: 'Confirm password' })}
                        onFocus={() => setFocusedTextField('confirm-password')}
                        onBlur={() => setFocusedTextField(null)}
                        onSubmitEditing={onSubmit}
                        secureTextEntry
                        returnKeyType="done"
                        textContentType="newPassword"
                        errorMessage={error.includes('Confirm password') ? error : undefined}
                      />
                    </FormItem>
                  </FormSection>
                </Form>
              </View>
            )}
          </View>
        </KeyboardAwareScrollView>
        <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
          {pendingVerification ? (
            <View className="px-12 py-4">
              <Button size="lg" onPress={onVerify}>
                <Text>Verify email</Text>
              </Button>
            </View>
          ) : Platform.OS === 'ios' ? (
            <View className=" px-12 py-4">
              <Button size="lg" onPress={onSubmit}>
                <Text>Continue</Text>
              </Button>
            </View>
          ) : (
            <View className="flex-row justify-end py-4 pl-6 pr-8">
              <Button
                onPress={() => {
                  if (focusedTextField !== 'confirm-password') {
                    KeyboardController.setFocusTo('next');
                    return;
                  }
                  KeyboardController.dismiss();
                  onSubmit();
                }}>
                <Text className="text-sm">
                  {focusedTextField !== 'confirm-password' ? 'Next' : 'Submit'}
                </Text>
              </Button>
            </View>
          )}
        </KeyboardStickyView>
      </View>
      <AlertAnchor ref={alertRef} />
    </>
  );
}
