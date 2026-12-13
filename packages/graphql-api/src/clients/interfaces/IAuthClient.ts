import { UserDTO, AuthPayload } from '@bank/shared';

export interface IAuthClient {
  registerUser(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
  }): Promise<AuthPayload>;
  login(input: { email: string; password: string }): Promise<AuthPayload>;
}
