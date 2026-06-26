// M1 smoke test of the deployed chain: login -> upload -> extract -> grounded Q&A.
// Run AFTER `yarn compose:up` (in another terminal): `node scripts/smoke.mjs`.
const BFF = process.env.BFF_URL ?? 'http://localhost:4000';

const json = (token) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function main() {
  const login = await fetch(`${BFF}/api/login`, {
    method: 'POST',
    headers: json(),
    body: JSON.stringify({ userId: 'emp-1' }),
  });
  const { accessToken } = await login.json();
  console.log('login:', login.status);

  const contentBase64 = Buffer.from('%PDF-1.4 fake payslip').toString('base64');
  const upload = await fetch(`${BFF}/api/payslips`, {
    method: 'POST',
    headers: json(accessToken),
    body: JSON.stringify({ filename: 'payslip.pdf', mediaType: 'application/pdf', contentBase64 }),
  });
  const uploadBody = await upload.json();
  console.log('upload:', upload.status, 'payrollRecordId=', uploadBody.payrollRecordId);

  const qa = await fetch(`${BFF}/api/qa`, {
    method: 'POST',
    headers: json(accessToken),
    body: JSON.stringify({ question: 'Why is my net salary lower this month?' }),
  });
  const qaBody = await qa.json();
  console.log('qa:', qa.status, '\nanswer:', qaBody.answer);
  console.log('groundedOn:', JSON.stringify(qaBody.groundedOn));

  if (login.status !== 200 || upload.status !== 201 || qa.status !== 200 || !qaBody.answer) {
    console.error('SMOKE FAILED');
    process.exit(1);
  }
  console.log('\nSMOKE OK');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
