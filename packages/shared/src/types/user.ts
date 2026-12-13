export interface RoleDTO {
  id: number;
  name: string;
  description: string | null;
}

export interface UserDTO {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  role: RoleDTO;
  status: string;
  createdAt: string;
  passwordHash?: string;
}
