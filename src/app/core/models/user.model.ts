export interface User {
  id: number;
  name: string;
  lastName: string;
  email: string;
  username: string;
  enabled: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserUpdateRequest {
  name: string;
  lastName: string;
  email: string;
  username: string;
  enabled: boolean;
}