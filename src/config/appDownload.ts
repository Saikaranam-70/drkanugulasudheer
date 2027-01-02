export const APP_VERSION = '1.0.5';
export const APK_DOWNLOAD_PATH = '/downloads/plus-sixty.apk';
export const APK_FILENAME = `Plus-Sixty-${APP_VERSION}.apk`;
export const PLAY_STORE_URL = (import.meta.env.VITE_PLAY_STORE_URL || '').trim();

export const HAS_LIVE_PLAY_STORE = Boolean(PLAY_STORE_URL);
export const PRIMARY_ANDROID_DOWNLOAD_URL = PLAY_STORE_URL || APK_DOWNLOAD_PATH;
