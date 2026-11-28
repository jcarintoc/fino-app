import { requireOptionalNativeModule } from 'expo';
import type * as LocalAuthenticationType from 'expo-local-authentication';

/**
 * Lazily loads `expo-local-authentication` only when the native module is
 * present in the current app binary, preventing top-level evaluation crashes
 * in older development clients.
 */
export function getLocalAuthentication(): typeof LocalAuthenticationType | null {
  if (!requireOptionalNativeModule('ExpoLocalAuthentication')) {
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-local-authentication') as typeof LocalAuthenticationType;
}
