/**
 * Chat Lock Service
 * Lock individual chats with a PIN code
 */

const STORAGE_KEY = "echat_chat_locks";
const APP_LOCK_KEY = "echat_app_lock";

interface ChatLock {
  chatId: string;
  pinHash: string;
  lockedAt: string;
}

interface AppLock {
  pinHash: string;
  enabled: boolean;
}

function hashPin(pin: string): string {
  // Simple hash for client-side PIN - not cryptographic
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(36);
}

// Chat locks are stored server-side (hashed PIN); this in-memory set is only a
// per-account view of which chats are locked, refreshed from the server.
let lockedChats = new Set<string>();
let lockedOwner: string | null = null;

export async function refreshChatLocks(): Promise<Set<string>> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data: { session } } = await supabase.auth.getSession();
  const owner = session?.user?.id ?? null;
  if (!owner) { lockedChats = new Set(); lockedOwner = null; return lockedChats; }
  const { data, error } = await supabase.rpc("list_my_chat_locks");
  if (error) throw error;
  if (owner !== lockedOwner) unlockedSessions.clear();
  lockedChats = new Set(((data as unknown as string[]) ?? []).map(String));
  lockedOwner = owner;
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* legacy cache */ }
  return lockedChats;
}

export function isChatLocked(chatId: string): boolean {
  return lockedOwner !== null && lockedChats.has(chatId);
}

export async function lockChat(chatId: string, pin: string): Promise<void> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { error } = await supabase.rpc("set_chat_lock", { p_chat_id: chatId, p_pin: pin });
  if (error) throw error;
  lockedChats.add(chatId);
}

export async function unlockChat(chatId: string, pin: string): Promise<boolean> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase.rpc("remove_chat_lock", { p_chat_id: chatId, p_pin: pin });
  if (error) throw error;
  if (data) { lockedChats.delete(chatId); unlockedSessions.delete(chatId); }
  return !!data;
}

export async function verifyChatPin(chatId: string, pin: string): Promise<boolean> {
  const { supabase } = await import("@/integrations/supabase/client");
  const { data, error } = await supabase.rpc("verify_chat_lock", { p_chat_id: chatId, p_pin: pin });
  if (error) return false;
  return !!data;
}

// App-level lock
export function getAppLock(): AppLock | null {
  try {
    const stored = localStorage.getItem(APP_LOCK_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setAppLock(pin: string): void {
  const lock: AppLock = { pinHash: hashPin(pin), enabled: true };
  localStorage.setItem(APP_LOCK_KEY, JSON.stringify(lock));
}

export function removeAppLock(): void {
  localStorage.removeItem(APP_LOCK_KEY);
}

export function verifyAppPin(pin: string): boolean {
  const lock = getAppLock();
  if (!lock) return true;
  return lock.pinHash === hashPin(pin);
}

export function isAppLockEnabled(): boolean {
  const lock = getAppLock();
  return !!lock?.enabled;
}

// Wallet-level lock — PIN is now stored HASHED ON THE SERVER using bcrypt
// (public.set_wallet_pin / public.verify_wallet_pin RPCs). The local
// `WALLET_LOCK_KEY` flag is kept ONLY as a UI hint indicating whether the user
// enabled the lock; it never contains the PIN.
const WALLET_LOCK_KEY = "echat_wallet_lock_enabled";

import { supabase } from "@/integrations/supabase/client";
import { getDeviceId } from "@/lib/walletSecurity";

export function isWalletLockEnabled(): boolean {
  return localStorage.getItem(WALLET_LOCK_KEY) === "true";
}

export async function refreshWalletLockFlag(): Promise<boolean> {
  const { data, error } = await supabase.rpc("has_wallet_pin");
  if (error) throw error;
  const enabled = !!data;
  localStorage.setItem(WALLET_LOCK_KEY, enabled ? "true" : "false");
  return enabled;
}

export async function setWalletPinAsync(pin: string): Promise<void> {
  const { error } = await supabase.rpc("set_wallet_pin", { p_pin: pin });
  if (error) throw error;
  localStorage.setItem(WALLET_LOCK_KEY, "true");
}

export async function removeWalletLockAsync(): Promise<void> {
  // Clear PIN server-side by setting empty is not allowed; instead we use a
  // dedicated edge function or simply mark the flag off. For now we require the
  // user to keep a PIN if enabled; disabling only clears the local UI flag.
  localStorage.removeItem(WALLET_LOCK_KEY);
}

/**
 * Verifies a PIN by delegating to the wallet-verify-pin edge function.
 * Returns true on success; on server error or bad PIN returns false.
 */
export async function verifyWalletPinAsync(pin: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke("wallet-verify-pin", {
      body: { pin, device_id: await getDeviceId() },
    });
    if (error) return false;
    return !!(data as any)?.ok;
  } catch {
    return false;
  }
}

// Deprecated sync API — kept only to avoid breaking legacy call sites.
// It now always returns true so the UI does not falsely gate access based on
// a local hash. Real enforcement happens server-side on money-moving RPCs.
export function verifyWalletPin(_pin: string): boolean {
  return true;
}
export function getWalletLock(): { pinHash: string; enabled: boolean } | null {
  return isWalletLockEnabled() ? { pinHash: "", enabled: true } : null;
}
export function setWalletLock(_pin: string): void {
  // No-op: PIN must be set via setWalletPinAsync.
  console.warn("setWalletLock is deprecated — use setWalletPinAsync().");
}
export function removeWalletLock(): void {
  localStorage.removeItem(WALLET_LOCK_KEY);
}

// Session tracking - avoid repeated PIN prompts
const unlockedSessions = new Set<string>();

export function markChatUnlocked(chatId: string): void {
  unlockedSessions.add(chatId);
}

export function isChatSessionUnlocked(chatId: string): boolean {
  return unlockedSessions.has(chatId);
}

export function clearUnlockedSessions(): void {
  unlockedSessions.clear();
}
