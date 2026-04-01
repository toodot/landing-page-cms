# Services Blueprint

## API Service (`services/api.ts`)

```typescript
import axios from 'axios';
import { Settings, ApiResponse, Tool, ExportFile } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

class ApiService {
  private client: axios.AxiosInstance;
  private settings: Settings;

  constructor() {
    this.client = axios.create({
      timeout: 30000,
      baseURL: 'https://api.openclaw.com',
    });
  }

  async init(settings: Settings) {
    this.settings = settings;
    this.client.defaults.baseURL = settings.endpointUrl;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${settings.apiKey}`;
  }

  async getTools(): Promise<ApiResponse<Tool[]>> {
    const res = await this.client.get('/tools');
    return { success: true, data: res.data };
  }

  async getTool(id: string): Promise<ApiResponse<Tool>> {
    const res = await this.client.get(`/tools/${id}`);
    return { success: true, data: res.data };
  }

  async updateToolStatus(id: string, status: string): Promise<ApiResponse> {
    await this.client.patch(`/tools/${id}/status`, { status });
    return { success: true };
  }

  async getExports(): Promise<ApiResponse<ExportFile[]>> {
    const res = await this.client.get('/exports');
    return { success: true, data: res.data };
  }

  async downloadExport(id: string): Promise<ApiResponse<string>> {
    const res = await this.client.get(`/exports/${id}/download`, {
      responseType: 'blob',
    });
    return { success: true, data: res.data };
  }

  async pairDevice(token: string, deviceId: string): Promise<ApiResponse> {
    const res = await this.client.post('/pair', { token, deviceId });
    return { success: true, data: res.data };
  }
}

export default new ApiService();
```

## Storage Service (`services/storage.ts`)

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, ExportFile } from '../types';

const STORAGE_KEYS = {
  SETTINGS: '@settings',
  EXPORTS: '@cached_exports',
  AUTH_TOKEN: '@auth_token',
};

class StorageService {
  async getSettings(): Promise<Settings | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  async saveSettings(settings: Settings): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  async clearSettings(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.SETTINGS);
  }

  async getAuthToken(): Promise<string | null> {
    return AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  async saveAuthToken(token: string): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  }

  async clearAuth(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.SETTINGS,
      STORAGE_KEYS.EXPORTS,
    ]);
  }

  async getCachedExports(): Promise<ExportFile[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EXPORTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  async saveCachedExports(exports: ExportFile[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.EXPORTS, JSON.stringify(exports));
  }
}

export default new StorageService();
```