/**
 * Prints an ADMIN_USERS entry for one staff member. The password is read from the terminal (not echoed)
 * or from stdin, never from argv, so it stays out of shell history.
 *   npm run admin:hash-password -- priya
 * Add the printed `name:salt.hash` to ADMIN_USERS (comma-separate several staff).
 */
import { createInterface } from 'node:readline';
import { hashPassword, normaliseName, parseUsers } from '../src/server/admin/auth';

async function readPassword(prompt: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: process.stdin.isTTY });
  if (process.stdin.isTTY) {
    // Hide typed characters.
    (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (s.includes(prompt)) process.stderr.write(prompt);
    };
  }
  const answer = await new Promise<string>((res) => rl.question(prompt, res));
  rl.close();
  if (process.stdin.isTTY) process.stderr.write('\n');
  return answer;
}

async function main() {
  const name = normaliseName(process.argv[2] ?? '');
  if (!name) throw new Error('Usage: npm run admin:hash-password -- <username>');
  const password = await readPassword('Password (min 12 characters): ');
  if (password.length < 12) throw new Error('Use at least 12 characters.');
  const entry = `${name}:${hashPassword(password)}`;
  if (parseUsers(entry).users.size !== 1) throw new Error('Usernames are lowercase letters, digits, . _ - (max 32).');
  console.log(entry);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
