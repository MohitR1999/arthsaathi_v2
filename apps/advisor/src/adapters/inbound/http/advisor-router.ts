import {
  checklistRequestSchema,
  explainRequestSchema,
  extractRequestSchema,
  qaRequestSchema,
  simulateTaxRequestSchema,
} from '@arthsaathi/contracts';
import { asyncHandler, getUserId, internalAuth, requireUser } from '@arthsaathi/shared';
import { Router } from 'express';
import type { AnswerQuestion } from '../../../application/usecases/answer-question';
import type { BuildChecklist } from '../../../application/usecases/build-checklist';
import type { ExplainComponent } from '../../../application/usecases/explain-component';
import type { ExtractPayslip } from '../../../application/usecases/extract-payslip';
import type { SimulateTax } from '../../../application/usecases/simulate-tax';

export interface AdvisorRouterDeps {
  extractPayslip: ExtractPayslip;
  answerQuestion: AnswerQuestion;
  explainComponent: ExplainComponent;
  simulateTax: SimulateTax;
  buildChecklist: BuildChecklist;
  internalToken: string;
}

export function buildAdvisorRouter(deps: AdvisorRouterDeps): Router {
  const router = Router();
  router.use(internalAuth(deps.internalToken));
  router.use(requireUser);

  router.post(
    '/advisor/extract',
    asyncHandler(async (req, res) => {
      const { documentId } = extractRequestSchema.parse(req.body);
      res.json(await deps.extractPayslip.execute(getUserId(res), documentId));
    }),
  );

  router.post(
    '/advisor/qa',
    asyncHandler(async (req, res) => {
      const { question, documentId } = qaRequestSchema.parse(req.body);
      res.json(await deps.answerQuestion.execute(getUserId(res), question, documentId));
    }),
  );

  router.post(
    '/advisor/explain',
    asyncHandler(async (req, res) => {
      const { component, payrollRecordId } = explainRequestSchema.parse(req.body);
      res.json(await deps.explainComponent.execute(getUserId(res), component, payrollRecordId));
    }),
  );

  router.post(
    '/advisor/simulate-tax',
    asyncHandler(async (req, res) => {
      const { additional80C, otherAssumptions } = simulateTaxRequestSchema.parse(req.body);
      res.json(await deps.simulateTax.execute(getUserId(res), additional80C, otherAssumptions));
    }),
  );

  router.post(
    '/advisor/checklist',
    asyncHandler(async (req, res) => {
      const { financialYear } = checklistRequestSchema.parse(req.body);
      res.json(await deps.buildChecklist.execute(getUserId(res), financialYear));
    }),
  );

  return router;
}
