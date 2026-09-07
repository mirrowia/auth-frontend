export interface Usuario {
  id: number;
  name?: string;
  lastName?: string;
  username: string;
  email?: string;
  role: string;
  active: boolean;
  lastLogin?: string | Date;
  createdAt?: string | Date;
}

export interface UserUpdateRequest {
  name?: string;
  lastName?: string;
  username?: string;
  email?: string;
  password?: string;
  role?: string;
  active?: boolean;
}