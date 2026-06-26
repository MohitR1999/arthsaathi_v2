import type { Logger } from '@arthsaathi/shared';
import {
  type LlmProvider,
  createLlmGateway,
} from '../adapters/outbound/http/create-llm-gateway';
import { HttpPayrollGateway } from '../adapters/outbound/http/http-payroll-gateway';
import { AnswerQuestion } from '../application/usecases/answer-question';
import { BuildChecklist } from '../application/usecases/build-checklist';
import { ExplainComponent } from '../application/usecases/explain-component';
import { ExtractPayslip } from '../application/usecases/extract-payslip';
import { SimulateTax } from '../application/usecases/simulate-tax';
import type { Container } from '../app';

export interface AdvisorConfig {
  internalToken: string;
  payrollUrl: string;
  /** 'wrapper' -> POST /llm/query (mock-llm); 'openai' -> OpenAI-compatible (LM Studio, …). */
  llmProvider: LlmProvider;
  llmBaseUrl: string;
  llmBearerToken: string;
  llmModel: string;
}

/** Composition root: wire HTTP gateways (Payroll, LLM) into the use cases. */
export function buildContainer(config: AdvisorConfig, logger?: Logger): Container {
  const payroll = new HttpPayrollGateway({
    baseUrl: config.payrollUrl,
    internalToken: config.internalToken,
  });

  const llm = createLlmGateway({
    provider: config.llmProvider,
    baseUrl: config.llmBaseUrl,
    apiKey: config.llmBearerToken,
    model: config.llmModel,
  });

  return {
    extractPayslip: new ExtractPayslip(payroll, llm, logger),
    answerQuestion: new AnswerQuestion(payroll, llm),
    explainComponent: new ExplainComponent(payroll, llm),
    simulateTax: new SimulateTax(payroll),
    buildChecklist: new BuildChecklist(payroll),
    internalToken: config.internalToken,
  };
}
