import { UserDTO, RegisterInput, LoginInput, AuthPayload } from '@bank/shared';

export interface IUserClient {
  getUser(id: number): Promise<UserDTO | null>;
  getUsers(filter: { role?: string; status?: string }): Promise<UserDTO[]>;
  createUser(input: RegisterInput): Promise<{ user: UserDTO; token: string }>;
  login(input: LoginInput): Promise<{ user: UserDTO; token: string }>;
}
