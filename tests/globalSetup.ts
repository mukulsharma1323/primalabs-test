import { execSync } from 'child_process';
import { rmSync } from 'fs';
import path from 'path';

export default async function globalSetup() {
  const rootDir = process.cwd();
  const possibleTestDbPaths = [
    path.join(rootDir, 'test.db'),
    path.join(rootDir, 'prisma', 'test.db'),
  ];

  for (const testDbPath of possibleTestDbPaths) {
    rmSync(testDbPath, { force: true });
  }

  execSync('npx prisma generate', {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: 'file:./test.db',
    },
  });

  execSync('RUST_LOG=trace npx prisma migrate deploy', {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: 'file:./test.db',
    },
  });
}
