import { Linking, Platform } from 'react-native';
import { appConfig } from '@/src/config/appConfig';

const PLAY_STORE_MARKET_URL = `market://details?id=${appConfig.androidPackageId}`;

async function openUrl(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Opens the platform store listing. Android tries the Play Store app first,
 * then the HTTPS listing. Returns false only when every fallback fails.
 */
export async function openStoreListing(): Promise<boolean> {
  if (Platform.OS === 'android') {
    const didOpenMarket = await openUrl(PLAY_STORE_MARKET_URL);
    if (didOpenMarket) {
      return true;
    }
    return openUrl(appConfig.playStoreUrl);
  }
  return openUrl(appConfig.appStoreUrl);
}
