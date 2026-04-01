// Core types for OpenClaw Mobile App

export type ToolStatus = 'active' | 'paused' | 'completed' | 'error';

export interface Tool {
  id: string;
  name: string;
  type: 'broadcast' | 'comment-runner' | 'export' | 'custom';
  status: ToolStatus;
  lastRun: string;
  target?: string;
  stats?: string;
  description?: string;
  config?: Record<string, any>;
}

export interface ExportFile {
  id: string;
  filename: string;
  type: string;
  size: string;
  sizeBytes?: number;
  created: string;
  createdAt: Date;
  toolName: string;
  toolId?: string;
  rowCount?: number;
  downloadUrl?: string;
}

export interface PairingData {
  token: string;
  deviceId: string;
  expiresAt: Date;
}

export interface Settings {
  // Account
  apiKey: string;
  endpointUrl: string;
  deviceName: string;

  // Request config
  timeout: number;
  retries: number;

  // Notifications
  notificationsEnabled: boolean;
  statusNotifications: boolean;
  exportNotifications: boolean;
  errorNotifications: boolean;
  weeklySummaries: boolean;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  Results: undefined;
  Settings: undefined;
  ToolDetails: { toolId: string };
  AddTool: undefined;
  ManualPairing: undefined;
};

export interface NotificationPayload {
  type: 'tool_status' | 'export_ready' | 'error' | 'summary';
  title: string;
  body: string;
  data?: Record<string, any>;
}