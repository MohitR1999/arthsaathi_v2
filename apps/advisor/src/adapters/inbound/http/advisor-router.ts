import { extractRequestSchema, qaRequestSchema } from '@arthsaathi/contracts';
import { asyncHandler, getUserId, internalAuth, requireUser } from '@arthsaathi/shared';
import { Router } from 'express';
import type { AnswerQuestion } from '../../../application/usecases/answer-question';
import type { ExtractPayslip } from '../../../application/usecases/extract-payslip';

export interface AdvisorRouterDeps {
  extractPayslip: ExtractPayslip;
  answerQuestion: AnswerQuestion;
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

  return router;
}
