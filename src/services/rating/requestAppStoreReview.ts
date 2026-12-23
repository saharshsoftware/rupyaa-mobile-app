import { Linking, Platform } from 'react-native';
import * as StoreReview from 'expo-store-review';
import { appConfig } from '@/src/config/appConfig';

/**
 * Opens the native in-app review prompt when available, otherwise the store listing.
 */
export async function requestAppStoreReview(): Promise<void> {
  try {
    if (await StoreReview.hasAction()) {
      await StoreReview.requestReview();
      return;
    }
    const storeUrl =
      Platform.OS === 'ios' ? appConfig.appStoreUrl : appConfig.playStoreUrl;
    await Linking.openURL(storeUrl);
  } catch {
    // A missing store app should not crash rating flows.
  }
}
