import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../../app';
import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { AskQuestion } from '../../../application/usecases/ask-question';
import { BuildChecklist } from '../../../application/usecases/build-checklist';
import { ExplainComponent } from '../../../application/usecases/explain-component';
import { GetDeclarations } from '../../../application/usecases/get-declarations';
import { GetPayrollRecords } from '../../../application/usecases/get-payroll-records';
import { LoginUser } from '../../../application/usecases/login-user';
import { SaveDeclaration } from '../../../application/usecases/save-declaration';
import { SimulateTax } from '../../../application/usecases/simulate-tax';
import { UploadPayslip } from '../../../application/usecases/upload-payslip';
import { FakeAdvisorGateway } from '../../../test/fakes/fake-advisor-gateway';
import { FakeIdentityGateway } from '../../../test/fakes/fake-identity-gateway';
import { FakePayrollGateway } from '../../../test/fakes/fake-payroll-gateway';

function setup() {
  const identity = new FakeIdentityGateway();
  const payroll = new FakePayrollGateway();
  const advisor = new FakeAdvisorGateway();
  const app = createApp({
    identity,
    loginUser: new LoginUser(identity),
    uploadPayslip: new UploadPayslip(payroll, advisor),
    askQuestion: new AskQuestion(advisor),
    explainComponent: new ExplainComponent(advisor),
    simulateTax: new SimulateTax(advisor),
    buildChecklist: new BuildChecklist(advisor),
    getPayrollRecords: new GetPayrollRecords(payroll),
    getDeclarations: new GetDeclarations(payroll),
    saveDeclaration: new SaveDeclaration(payroll),
  });
  return { app, identity, payroll, advisor };
}

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const upload = { filename: 'p.pdf', mediaType: 'application/pdf', contentBase64: 'QQ==' };

describe('BFF /api/login', () => {
  it('forwards to Identity and returns the token', async () => {
    const res = await request(setup().app).post('/api/login').send({ userId: 'emp-1' });
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBe('good-token');
  });
});

describe('protected routes', () => {
  it('rejects /api/qa without a bearer token (401)', async () => {
    const res = await request(setup().app).post('/api/qa').send({ question: 'q' });
    expect(res.status).toBe(401);
  });

  it('rejects an invalid/expired token (401)', async () => {
    const res = await request(setup().app).post('/api/qa').set(bearer('nope')).send({ question: 'q' });
    expect(res.status).toBe(401);
  });

  it('derives identity from the token, never from the body', async () => {
    const { app, advisor } = setup();
    const res = await request(app)
      .post('/api/qa')
      .set(bearer('good-token'))
      // a malicious body trying to impersonate someone else:
      .send({ question: 'why lower?', userId: 'mallory' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toBe('grounded answer');
    expect(advisor.askCalls[0]?.userId).toBe('alice'); // from introspection, not the body
  });

  it('returns the caller payroll records (identity from the token)', async () => {
    const { app, payroll } = setup();
    payroll.recordsByUser.set('alice', [buildPayrollRecord({ id: 'rec-9', netPay: 72300 })]);

    const res = await request(app).get('/api/payroll/records').set(bearer('good-token'));

    expect(res.status).toBe(200);
    expect(res.body.records).toHaveLength(1);
    expect(res.body.records[0].netPay).toBe(72300);
    expect(payroll.recordsCalls[0]).toBe('alice');
  });

  it('rejects /api/payroll/records without a bearer token (401)', async () => {
    const res = await request(setup().app).get('/api/payroll/records');
    expect(res.status).toBe(401);
  });

  it('forwards /api/explain under the token identity', async () => {
    const { app, advisor } = setup();
    const res = await request(app)
      .post('/api/explain')
      .set(bearer('good-token'))
      .send({ component: 'hra', userId: 'mallory' });

    expect(res.status).toBe(200);
    expect(res.body.component).toBe('hra');
    expect(advisor.explainCalls[0]?.userId).toBe('alice');
  });

  it('forwards /api/simulate-tax under the token identity', async () => {
    const { app, advisor } = setup();
    const res = await request(app)
      .post('/api/simulate-tax')
      .set(bearer('good-token'))
      .send({ additional80C: 150000 });

    expect(res.status).toBe(200);
    expect(res.body.delta).toBe(31200);
    expect(advisor.simulateCalls[0]?.userId).toBe('alice');
  });

  it('forwards /api/checklist under the token identity', async () => {
    const { app, advisor } = setup();
    const res = await request(app).post('/api/checklist').set(bearer('good-token')).send({});

    expect(res.status).toBe(200);
    expect(res.body.items[0].item).toBe('Section 80C');
    expect(advisor.checklistCalls[0]?.userId).toBe('alice');
  });

  it('saves and lists declarations under the token identity', async () => {
    const { app, payroll } = setup();
    const declared = { sec80C: 150000, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 };

    const saved = await request(app)
      .post('/api/declarations')
      .set(bearer('good-token'))
      .send({ financialYear: '2024-25', declared });
    expect(saved.status).toBe(201);
    expect(payroll.saveDeclarationCalls[0]?.userId).toBe('alice');

    const list = await request(app).get('/api/declarations').set(bearer('good-token'));
    expect(list.status).toBe(200);
    expect(Array.isArray(list.body.declarations)).toBe(true);
  });

  it('composes upload: store (Payroll) then extract (Advisor) under the token identity', async () => {
    const { app, payroll, advisor } = setup();
    const res = await request(app).post('/api/payslips').set(bearer('good-token')).send(upload);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ documentId: 'doc-1', payrollRecordId: 'rec-1' });
    expect(res.body.extracted).toBeTruthy();
    expect(payroll.storeCalls[0]?.userId).toBe('alice');
    expect(advisor.extractCalls[0]).toEqual({ userId: 'alice', documentId: 'doc-1' });
  });
});
