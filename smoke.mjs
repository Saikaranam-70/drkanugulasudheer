import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { once } from 'node:events';
const cwd = await mkdtemp(join(tmpdir(), 'clinic-ci-'));
const password = randomBytes(32).toString('hex');
const child = spawn(process.execPath, [resolve('dist-server/index.js')], {
  cwd, stdio: 'inherit',
  env: { NODE_ENV: 'production', PORT: '18467', DATABASE_URL: '',
    ADMIN_USERNAME: 'test@example.invalid', ADMIN_PASSWORD: password,
    JWT_SECRET: randomBytes(48).toString('hex') }
});
try {
  for (let i = 0; i < 40; i++) {
    if (child.exitCode !== null) throw Error('Server exited');
    const r = await fetch('http://127.0.0.1:18467/api/health', {signal:AbortSignal.timeout(1500)}).catch(()=>null);
    if (r?.ok && (await r.json()).ok === true) {
      const cfg = await fetch('http://127.0.0.1:18467/api/payments/config');
      if (!cfg.ok || (await cfg.json()).enabled !== false) throw Error('Unexpected payment config');
      const base = 'http://127.0.0.1:18467/api';
      const login = await fetch(base + '/admin/login', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({username:'test@example.invalid',password})
      });
      const {token} = await login.json();
      const otp = '567890';
      const setup = await fetch(base + '/admin/reviewer', {
        method:'PUT', headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
        body:JSON.stringify({otp})
      });
      if (!setup.ok) throw Error('Reviewer setup failed');
      await checkDemo(base, otp);
      break;
    }
    if(i === 39) throw Error('Startup timeout');
    await new Promise(r=>setTimeout(r,500));
  }
} finally {
  if (child.exitCode === null) { const done=once(child,'exit'); child.kill(); await done; }
  await rm(cwd,{recursive:true,force:true});
}

async function checkDemo(base, otp) {
  async function request(path, method, data, token, expected = 200) {
    const res = await fetch(base + path, {
      method, headers: { 'Content-Type': 'application/json', ...(token && {Authorization: 'Bearer ' + token}) },
      body: JSON.stringify(data),
    });
    if (res.status !== expected) throw Error(path + ' returned ' + res.status);
    return res.json();
  }
  const email = 'reviewer@plussixty.in';
  const auth = '/patient/auth/';
  const ask = await request(auth + 'request-otp', 'POST', {email});
  if (ask.deliveredVia !== 'reviewer_test') throw Error('Email delivery not isolated');
  const wrong = otp === '000000' ? '111111' : '000000';
  await request(auth + 'verify-otp', 'POST', {email, otp:wrong}, null, 401);
  for (const consultationType of ['in_person', 'online_video']) {
    const {token, patient} = await request(auth + 'verify-otp', 'POST', {email, otp});
    if (patient.id !== -1 || !token.startsWith('demo_')) throw Error('Expected isolated reviewer');
    await request('/patient/me', 'GET', undefined, token);
    const empty = await request('/patient/appointments', 'GET', undefined, token);
    if (empty.appointments.length) throw Error('Expected empty demo');
    await request('/payments/create-order', 'POST', {}, token, 403);
    const {appointment} = await request('/appointments', 'POST', {consultationType,appointmentDate:'2030-02-01',timeSlot:'09:00'},token,201);
    if (!appointment.bookingRef.startsWith('DEMO-')) throw Error('Expected demo reference');
    await request('/patient/appointments/'+appointment.bookingRef+'/cancel','PATCH',{},token);
    const visits = await request('/patient/appointments','GET',undefined,token);
    if (visits.appointments[0].status !== 'cancelled') throw Error('Cancellation failed');
    await request('/patient/me','DELETE',undefined,token);
    await request('/patient/me','GET',undefined,token,401);
  }
  console.log('Demo login, incorrect code, isolation, clinic and video bookings, cancellations, deletion and payment block passed');
}
