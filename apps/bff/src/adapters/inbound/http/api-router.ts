import {
  checklistRequestSchema,
  explainRequestSchema,
  loginRequestSchema,
  qaRequestSchema,
  saveDeclarationRequestSchema,
  simulateTaxRequestSchema,
  uploadPayslipRequestSchema,
} from '@arthsaathi/contracts';
import { asyncHandler, getUserId } from '@arthsaathi/shared';
import cors from 'cors';
import { Router } from 'express';
import type { IdentityGateway } from '../../../application/ports/outbound/identity-gateway';
import type { AskQuestion } from '../../../application/usecases/ask-question';
import type { BuildChecklist } from '../../../application/usecases/build-checklist';
import type { ExplainComponent } from '../../../application/usecases/explain-component';
import type { GetDeclarations } from '../../../application/usecases/get-declarations';
import type { GetPayrollRecords } from '../../../application/usecases/get-payroll-records';
import type { LoginUser } from '../../../application/usecases/login-user';
import type { SaveDeclaration } from '../../../application/usecases/save-declaration';
import type { SimulateTax } from '../../../application/usecases/simulate-tax';
import type { UploadPayslip } from '../../../application/usecases/upload-payslip';
import { requireAuth } from './require-auth';

export interface ApiRouterDeps {
  identity: IdentityGateway;
  loginUser: LoginUser;
  uploadPayslip: UploadPayslip;
  askQuestion: AskQuestion;
  explainComponent: ExplainComponent;
  simulateTax: SimulateTax;
  buildChecklist: BuildChecklist;
  getPayrollRecords: GetPayrollRecords;
  getDeclarations: GetDeclarations;
  saveDeclaration: SaveDeclaration;
}

/** The only public surface. Auth resolved once here; identity injected downstream. */
export function buildApiRouter(deps: ApiRouterDeps): Router {
  const router = Router();
  router.use(cors());

  router.post(
    '/api/login',
    asyncHandler(async (req, res) => {
      const body = loginRequestSchema.parse(req.body);
      res.json(await deps.loginUser.execute(body));
    }),
  );

  const auth = requireAuth(deps.identity);

  router.post(
    '/api/payslips',
    auth,
    asyncHandler(async (req, res) => {
      const body = uploadPayslipRequestSchema.parse(req.body);
      res.status(201).json(await deps.uploadPayslip.execute(getUserId(res), body));
    }),
  );

  router.post(
    '/api/qa',
    auth,
    asyncHandler(async (req, res) => {
      const body = qaRequestSchema.parse(req.body);
      res.json(await deps.askQuestion.execute(getUserId(res), body));
    }),
  );

  router.post(
    '/api/explain',
    auth,
    asyncHandler(async (req, res) => {
      const body = explainRequestSchema.parse(req.body);
      res.json(await deps.explainComponent.execute(getUserId(res), body));
    }),
  );

  router.post(
    '/api/simulate-tax',
    auth,
    asyncHandler(async (req, res) => {
      const body = simulateTaxRequestSchema.parse(req.body);
      res.json(await deps.simulateTax.execute(getUserId(res), body));
    }),
  );

  router.post(
    '/api/checklist',
    auth,
    asyncHandler(async (req, res) => {
      const body = checklistRequestSchema.parse(req.body);
      res.json(await deps.buildChecklist.execute(getUserId(res), body));
    }),
  );

  router.get(
    '/api/payroll/records',
    auth,
    asyncHandler(async (_req, res) => {
      res.json({ records: await deps.getPayrollRecords.execute(getUserId(res)) });
    }),
  );

  router.get(
    '/api/declarations',
    auth,
    asyncHandler(async (_req, res) => {
      res.json({ declarations: await deps.getDeclarations.execute(getUserId(res)) });
    }),
  );

  router.post(
    '/api/declarations',
    auth,
    asyncHandler(async (req, res) => {
      const body = saveDeclarationRequestSchema.parse(req.body);
      res.status(201).json(await deps.saveDeclaration.execute(getUserId(res), body));
    }),
  );

  return router;
}
