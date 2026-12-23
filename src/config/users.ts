import path from 'node:path';
import { env } from './env';

export interface User {
  username: string;
  password: string;
  /** Session file written by the setup project and reused by the UI tests. */
  storageState: string;
}

const createUser = (key: string, username: string): User => ({
  username,
  password: env.SAUCE_PASSWORD,
  storageState: path.resolve('.auth', `${key}.json`),
});

export const users = {
  standard: createUser('standard', env.STANDARD_USERNAME),
  problem: createUser('problem', env.PROBLEM_USERNAME),
};
