export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface NodeItem {
  id: string;
  mac_address: string;
  name: string;
  status: "ONLINE" | "OFFLINE";
  last_vbatt: number | null;
  updated_at: string;
  current_firmware?: {
    version: string;
  } | null;
}

export interface TelemetryPoint {
  time: string;
  ax: number;
  ay: number;
  az: number;
  vbatt: number;
}

export interface OtaLog {
  id: string;
  status: string;
  started_at: string;
  completed_at: string | null;
  target_firmware?: {
    version: string;
    file_name: string;
  };
  node?: {
    name: string;
    mac_address: string;
  };
  admin?: {
    email: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  role: "ADMIN" | "USER";
}

export interface LoginData {
  token?: string;
  access_token?: string;
  refresh_token: string;
  user: UserProfile;
}

export interface RefreshData {
  access_token?: string;
  token?: string;
  refresh_token: string;
}

export interface User {
  id: string;
  email: string;
  role: "ADMIN" | "USER";
}

export interface UsersData {
  users: User[];
}

export interface Gateway {
  id: string;
  name: string;
  mac_address: string;
  location: string;
  status: "ONLINE" | "OFFLINE";
  created_at?: string;
  updated_at?: string;
}

export interface Device {
  id: string;
  name: string;
  mac_address: string;
  gateway_id: string;
  status: "ONLINE" | "OFFLINE";
  last_vbatt?: number | null;
  created_at?: string;
  updated_at?: string;
}
