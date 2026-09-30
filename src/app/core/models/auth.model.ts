import { UserApplicationRole } from './user-application-role.model';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  applications: UserApplicationRole[];
}

export interface SessionResponse {
  authenticated: boolean; username: string | null; 
}

export interface SelectApplicationRequest {
  applicationCode: string;
}

export interface TokenResponse {
  message: string;
}

export interface LogoutResponse {
  message: string;
}

export interface RegisterRequest {
  name: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}

export interface MeResponse {
  id: number;
  username: string;
  name: string;
  lastName: string;
  email: string;
  enabled: boolean;
  applications: UserApplicationRole[];
}