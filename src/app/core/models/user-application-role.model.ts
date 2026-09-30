export interface UserApplicationRole {
  userId: number;
  username: string;
  applicationId: number;
  applicationName: string;
  applicationCode: string;
  roleId: number;
  roleName: string;
}

export interface UserApplicationAccessRequest {
  applicationId: number;
  roleId: number;
}