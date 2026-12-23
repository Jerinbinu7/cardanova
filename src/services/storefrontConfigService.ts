import { supabase } from '../lib/supabase';

/**
 * Shared persistence helper for CMS-managed storefront configs.
 * Writes through to:
 *   1. localStorage (instant reactive updates in the same browser & offline fallback)
 *   2. Custom window event (live UI refresh without reload)
 *   3. Supabase `storefront_config` table (shared across all visitors/devices)
 */

export function readLocalConfig<T>(storageKey: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // ignore parse/storage errors and fall back
  }
  return fallback;
}

export function writeLocalConfig<T>(storageKey: string, eventName: string, value: T): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value));
    window.dispatchEvent(new Event(eventName));
  } catch (e) {
    console.error(`[storefrontConfig] Failed to save ${storageKey} locally:`, e);
  }
}

export async function fetchRemoteConfig<T>(key: string): Promise<T | null> {
  try {
    const { data, error } = await supabase
      .from('storefront_config')
      .select('value')
      .eq('key', key)
      .maybeSingle();

    if (error) {
      // Gracefully ignore missing table (42P01 / PGRST205) so storefront continues working
      return null;
    }
    return (data?.value as T) ?? null;
  } catch {
    return null;
  }
}

export async function saveRemoteConfig<T>(
  key: string,
  value: T
): Promise<{ synced: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('storefront_config')
      .upsert(
        { key, value, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );

    if (error) {
      return { synced: false, error: error.message };
    }
    return { synced: true };
  } catch (e: any) {
    return { synced: false, error: e?.message || 'Unknown error' };
  }
}
