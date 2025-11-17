import AsyncStorage from '@react-native-async-storage/async-storage';

const CONSENT_STORAGE_KEY = 'nativewindui:consent-accepted';

export async function hasAcceptedConsent(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(CONSENT_STORAGE_KEY);
    return value === 'true';
  } catch (error) {
    console.warn('Failed to read consent state', error);
    return false;
  }
}

export async function setConsentAccepted(): Promise<void> {
  try {
    await AsyncStorage.setItem(CONSENT_STORAGE_KEY, 'true');
  } catch (error) {
    console.warn('Failed to persist consent', error);
  }
}

export { CONSENT_STORAGE_KEY };
