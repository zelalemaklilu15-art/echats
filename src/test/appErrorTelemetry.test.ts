import { describe, expect, it } from 'vitest';
import { claimModuleRecovery, describeAppError, safeErrorPage } from '@/lib/appErrorTelemetry';

describe('private error diagnostics', () => {
  it('drops identities, query tokens, private messages and raw stack traces', () => {
    const error = new TypeError('Private message alice@example.com PIN=1234 token=secret');
    const result = describeAppError(error, 'react', '/chat/private-user-id?token=secret', 'Chrome/120 Android personal-device', 'index-AbCd1234.js', true);
    expect(result).toEqual({ stage: 'react', code: 'TypeError', page: '/chat', browser: 'Chrome', platform: 'Android', asset: '', release: 'index-AbCd1234.js', source: '', online: true });
    expect(JSON.stringify(result)).not.toMatch(/alice|1234 token|secret|private-user|personal-device/);
  });
  it('reports missing compiled modules without preserving their origin or query', () => {
    const result = describeAppError(new TypeError('Failed to fetch dynamically imported module: https://echats.site/assets/bootstrap-DScqzR9M.js?token=secret'), 'boot', '/etok', '', 'index-AbCd1234.js', true);
    expect(result.code).toBe('module_load_failed');
    expect(result.asset).toBe('bootstrap-DScqzR9M.js');
    expect(JSON.stringify(result)).not.toContain('secret');
  });
  it('never records the hidden admin path or unknown private routes', () => {
    expect(safeErrorPage('/zola0890/admin')).toBe('/');
    expect(safeErrorPage('/alice@example.com')).toBe('/');
    expect(safeErrorPage('/pay/user-id/500?pin=1234')).toBe('/pay');
  });
  it('retains only compiled file and line numbers, not raw stack or message', () => {
    const error = new TypeError('private email alice@example.com');
    error.stack = 'TypeError: private email alice@example.com\n at privateFunction (https://echats.site/assets/Etok-AbCd1234.js:12:98)';
    const event = describeAppError(error, 'react', '/etok', '', '', true);
    expect(event.source).toBe('Etok-AbCd1234.js:12:98');
    expect(JSON.stringify(event)).not.toMatch(/alice|privateFunction|https/);
  });
});

describe('bounded module recovery', () => {
  const makeStorage = () => {
    const values = new Map<string, string>();
    return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
  };
  const error = new TypeError('Failed to fetch dynamically imported module');
  it('reloads only once per release and permits recovery after a new release', () => {
    const storage = makeStorage();
    expect(claimModuleRecovery(error, storage, 'release-one', true)).toBe(true);
    expect(claimModuleRecovery(error, storage, 'release-one', true)).toBe(false);
    expect(claimModuleRecovery(error, storage, 'release-two', true)).toBe(true);
  });
  it('does not reload offline or for unrelated errors', () => {
    expect(claimModuleRecovery(error, makeStorage(), 'release', false)).toBe(false);
    expect(claimModuleRecovery(new Error('render failed'), makeStorage(), 'release', true)).toBe(false);
  });
  it('does not reload when the loop guard cannot be persisted', () => {
    expect(claimModuleRecovery(error, { getItem: () => { throw new Error('denied'); }, setItem: () => {} }, 'release', true)).toBe(false);
  });
});