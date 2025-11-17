import { isClerkAPIResponseError, useSignIn } from '@clerk/clerk-expo';
import { useHeaderHeight } from '@react-navigation/elements';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import {
  Image,
  Keyboard,
  Platform,
  Pressable,
  View,
  type NativeSyntheticEvent,
  type TextInputFocusEventData,
  type TextInputKeyPressEventData,
} from 'react-native';
import { KeyboardAwareScrollView, KeyboardController } from 'react-native-keyboard-controller';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityIndicator } from '@/components/nativewindui/ActivityIndicator';
import { AlertAnchor } from '@/components/nativewindui/Alert';
import type { AlertMethods } from '@/components/nativewindui/Alert/types';
import { Button } from '@/components/nativewindui/Button';
import { Text } from '@/components/nativewindui/Text';
import { TextField } from '@/components/nativewindui/TextField';
import { cn } from '@/lib/cn';
import { useColorScheme } from '@/lib/useColorScheme';

const LOGO_SOURCE = {
  uri: 'https://nativewindui.com/_next/image?url=/_next/static/media/original-logo.28276aeb.png&w=2048&q=75',
};

const COUNTDOWN_SECONDS_TO_RESEND_CODE = 30;
const NUM_OF_CODE_CHARACTERS = 6;

const SCREEN_OPTIONS = {
  headerTransparent: true,
  title: '',
  headerShown: true,
};

export default function OneTimePasswordScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { signIn, isLoaded, setActive } = useSignIn();
  const params = useLocalSearchParams<{ email?: string }>();
  const email = typeof params.email === 'string' ? params.email : undefined;

  const [countdown, setCountdown] = React.useState(COUNTDOWN_SECONDS_TO_RESEND_CODE);
  const [codeValues, setCodeValues] = React.useState(Array(NUM_OF_CODE_CHARACTERS).fill(''));
  const [errorIndexes, setErrorIndexes] = React.useState<number[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);
  const alertRef = React.useRef<AlertMethods>(null);
  const countdownIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  const resetCountdown = React.useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    setCountdown(COUNTDOWN_SECONDS_TO_RESEND_CODE);
    countdownIntervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
            countdownIntervalRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  React.useEffect(() => {
    resetCountdown();
    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [resetCountdown]);

  const showAlert = React.useCallback((message: string, title = 'Verification error') => {
    alertRef.current?.alert({
      title,
      message,
      buttons: [{ text: 'OK' }],
    });
  }, []);

  async function resendCode() {
    if (!isLoaded || countdown > 0 || isResending) {
      return;
    }
    setIsResending(true);
    try {
      await signIn?.prepareSecondFactor({
        strategy: 'email_code',
      });
      resetCountdown();
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        showAlert(err.errors[0]?.message ?? 'Unable to resend verification code');
      } else {
        showAlert('Unable to resend verification code');
      }
    } finally {
      setIsResending(false);
    }
  }

  async function onSubmit() {
    if (!isLoaded || isLoading) {
      return;
    }

    const missing = codeValues
      .map((str, index) => (str === '' ? index : -1))
      .filter((index) => index !== -1);
    if (missing.length > 0) {
      setErrorIndexes(missing);
      showAlert('Please fill in the entire verification code.');
      return;
    }
    setErrorIndexes([]);

    setIsLoading(true);
    try {
      const attempt = await signIn?.attemptSecondFactor({
        strategy: 'email_code',
        code: codeValues.join(''),
      });
      if (attempt?.status === 'complete') {
        await setActive?.({ session: attempt.createdSessionId });
        router.replace('/(tabs)/home');
        return;
      }
      showAlert('Additional steps are required to finish signing in.');
    } catch (err) {
      if (isClerkAPIResponseError(err)) {
        showAlert(err.errors[0]?.message ?? 'Invalid verification code');
        return;
      }
      showAlert('Invalid verification code');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Stack.Screen options={SCREEN_OPTIONS} />
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-1 px-8"
        style={{ paddingBottom: insets.bottom, paddingTop: headerHeight }}
        extraKeyboardSpace={-insets.bottom + 12}>
        <View className="flex-1 justify-center gap-3">
          <View className="items-center pb-1">
            <Image source={LOGO_SOURCE} className="h-10 w-10" resizeMode="contain" />
          </View>
          <View className="gap-1">
            <Text variant="title1" className="text-center font-semibold">
              Enter your code
            </Text>
            <Text variant="subhead" className="text-center">
              We sent the code to{' '}
              <Text variant="subhead" className="font-semibold">
                {email ?? 'your email'}
              </Text>
            </Text>
          </View>
          <View className="flex-row justify-between gap-2 py-3">
            {codeValues.map((value, index) => (
              <OTPField
                key={index}
                index={index}
                value={value}
                codeValues={codeValues}
                setCodeValues={setCodeValues}
                isLoading={isLoading}
                onSubmit={onSubmit}
                hasError={errorIndexes.includes(index)}
              />
            ))}
          </View>

          <Animated.View className="flex-row justify-center gap-0.5">
            <Animated.View layout={Platform.select({ ios: LinearTransition })}>
              <Text variant="caption1" className="text-center font-medium opacity-70">
                Didn&rsquo;t receive the code?{' '}
              </Text>
            </Animated.View>
            {countdown > 0 ? (
              <Animated.View
                key="resend-in"
                entering={Platform.select({ ios: FadeIn })}
                layout={Platform.select({ ios: LinearTransition })}>
                <Text variant="caption1" className="font-normal opacity-70">
                  Resend in {countdown} second{countdown > 1 ? 's' : ''}
                </Text>
              </Animated.View>
            ) : (
              <Animated.View
                key="resend"
                entering={Platform.select({ ios: FadeIn.duration(500) })}
                layout={Platform.select({ ios: LinearTransition })}>
                <Pressable
                  className="active:opacity-70"
                  onPress={resendCode}
                  disabled={isResending || isLoading}>
                  <Text className="text-xs font-semibold opacity-90">
                    {isResending ? 'Sending…' : 'Resend'}
                  </Text>
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>
        </View>
        <Button size="lg" onPress={onSubmit} disabled={isLoading}>
          {isLoading ? (
            <View className="py-1">
              <ActivityIndicator color="white" />
            </View>
          ) : (
            <Text>Continue</Text>
          )}
        </Button>
      </KeyboardAwareScrollView>
      <AlertAnchor ref={alertRef} />
    </>
  );
}

const OTP_FIELD_SELECTION = { start: 0, end: 1 };

type OTPFieldProps = {
  index: number;
  value: string;
  codeValues: string[];
  setCodeValues: React.Dispatch<React.SetStateAction<string[]>>;
  isLoading: boolean;
  onSubmit: () => void;
  hasError: boolean;
};

function OTPField({
  index,
  value,
  codeValues,
  setCodeValues,
  isLoading,
  onSubmit,
  hasError,
}: OTPFieldProps) {
  const { colors } = useColorScheme();
  const [isFocused, setIsFocused] = React.useState(false);

  function onKeyPress({ nativeEvent }: NativeSyntheticEvent<TextInputKeyPressEventData>) {
    if (nativeEvent.key === 'Backspace' && value === '') {
      KeyboardController.setFocusTo('prev');
    }
    if (value === nativeEvent.key) {
      KeyboardController.setFocusTo('next');
    }
  }

  function onFocus(e: NativeSyntheticEvent<TextInputFocusEventData>) {
    e.currentTarget.setNativeProps({
      selection: { start: 0, end: value?.toString().length },
    });
    setIsFocused(true);
  }

  function onBlur() {
    setIsFocused(false);
  }

  function onChangeText(text: string) {
    setCodeValues((prev) => {
      const values = [...prev];

      if (text.length === 0) {
        values[index] = '';
        if (codeValues[index + 1] === '') {
          KeyboardController.setFocusTo('prev');
        }
        return values;
      }

      for (let i = 0; i < text.length; i++) {
        if (index + i >= NUM_OF_CODE_CHARACTERS) {
          break;
        }
        values[index + i] = text.charAt(i);
      }
      if (text.length < NUM_OF_CODE_CHARACTERS - 1) {
        KeyboardController.setFocusTo('next');
      } else {
        Keyboard.dismiss();
      }

      return values;
    });
  }

  return (
    <TextField
      value={value}
      editable={!isLoading}
      keyboardType="numeric"
      autoComplete="sms-otp"
      textContentType="oneTimeCode"
      containerClassName={cn(
        'flex-1 ios:bg-background ios:shadow-sm ios:shadow-muted/40 ios:border ios:border-border ios:rounded-lg',
        isFocused && 'ios:border-primary border-primary'
      )}
      className="bg-card/80 ios:rounded-lg pr-2.5 text-center"
      clearButtonMode="never"
      materialHideActionIcons
      materialRingColor={hasError ? colors.destructive : undefined}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyPress={onKeyPress}
      onChangeText={onChangeText}
      onSubmitEditing={
        index === NUM_OF_CODE_CHARACTERS - 1
          ? onSubmit
          : () => KeyboardController.setFocusTo('next')
      }
      submitBehavior="submit"
      selection={OTP_FIELD_SELECTION}
      accessibilityHint={hasError ? 'Missing OTP Character' : undefined}
    />
  );
}
