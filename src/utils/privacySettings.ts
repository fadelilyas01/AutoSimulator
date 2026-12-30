export interface PrivacySettings {
  aiAssistantEnabled: boolean;
  updatedAt: string;
}

const PRIVACY_STORAGE_KEY = 'autoecole_privacy_v1';
const ALL_APP_STORAGE_KEYS = [
  'autoecole_progress_v1',
  'autoecole_progress',
  PRIVACY_STORAGE_KEY,
];

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  aiAssistantEnabled: true,
  updatedAt: '',
};

export function loadPrivacySettings(): PrivacySettings {
  try {
    const raw = localStorage.getItem(PRIVACY_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PRIVACY_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ...DEFAULT_PRIVACY_SETTINGS };
    }
    const record = parsed as Record<string, unknown>;
    return {
      aiAssistantEnabled:
        typeof record.aiAssistantEnabled === 'boolean' ? record.aiAssistantEnabled : true,
      updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt.slice(0, 64) : '',
    };
  } catch {
    return { ...DEFAULT_PRIVACY_SETTINGS };
  }
}

export function savePrivacySettings(settings: PrivacySettings): void {
  try {
    localStorage.setItem(
      PRIVACY_STORAGE_KEY,
      JSON.stringify({
        aiAssistantEnabled: settings.aiAssistantEnabled,
        updatedAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function isAiAssistantEnabled(): boolean {
  return loadPrivacySettings().aiAssistantEnabled;
}

export function exportLocalUserData(): string {
  const payload: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    application: 'Auto-École Virtuelle (QC / ON / FR)',
    storageScope: 'local-device-only',
    privacySettings: loadPrivacySettings(),
    progress: null,
  };

  try {
    const progressRaw =
      localStorage.getItem('autoecole_progress_v1') ?? localStorage.getItem('autoecole_progress');
    if (progressRaw) {
      payload.progress = JSON.parse(progressRaw);
    }
  } catch {
    payload.progress = null;
  }

  return JSON.stringify(payload, null, 2);
}

export function eraseAllLocalUserData(): void {
  for (const key of ALL_APP_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}
