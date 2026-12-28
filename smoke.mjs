import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { once } from 'node:events';
const cwd = await mkdtemp(join(tmpdir(), 'clinic-ci-'));
const child = spawn(process.execPath, [resolve('dist-server/index.js')], {
  cwd, stdio: 'inherit',
  env: { NODE_ENV: 'production', PORT: '18467', DATABASE_URL: '',
    ADMIN_USERNAME: 'test@example.invalid', ADMIN_PASSWORD: randomBytes(32).toString('hex'),
    JWT_SECRET: randomBytes(48).toString('hex') }
});
try {
  for (let i = 0; i < 40; i++) {
    if (child.exitCode !== null) throw Error('Server exited');
    const r = await fetch('http://127.0.0.1:18467/api/health', {signal:AbortSignal.timeout(1500)}).catch(()=>null);
    if (r?.ok && (await r.json()).ok === true) {
      const cfg = await fetch('http://127.0.0.1:18467/api/payments/config');
      if (!cfg.ok || (await cfg.json()).enabled !== false) throw Error('Unexpected payment config');
      console.log('Health and payment config passed');
      break;
    }
    if(i === 39) throw Error('Startup timeout');
    await new Promise(r=>setTimeout(r,500));
  }
} finally {
  if (child.exitCode === null) { const done=once(child,'exit'); child.kill(); await done; }
  await rm(cwd,{recursive:true,force:true});
}
