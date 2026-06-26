import { createLlmClient } from '@arthsaathi/llm-client';
import { HttpPayrollGateway } from '../adapters/outbound/http/http-payroll-gateway';
import { LlmClientGateway } from '../adapters/outbound/http/llm-gateway';
import { AnswerQuestion } from '../application/usecases/answer-question';
import { BuildChecklist } from '../application/usecases/build-checklist';
import { ExplainComponent } from '../application/usecases/explain-component';
import { ExtractPayslip } from '../application/usecases/extract-payslip';
import { SimulateTax } from '../application/usecases/simulate-tax';
import type { Container } from '../app';

export interface AdvisorConfig {
  internalToken: string;
  payrollUrl: string;
  llmBaseUrl: string;
  llmBearerToken: string;
}

/** Composition root: wire HTTP gateways (Payroll, LLM) into the use cases. */
export function buildContainer(config: AdvisorConfig): Container {
  const payroll = new HttpPayrollGateway({
    baseUrl: config.payrollUrl,
    internalToken: config.internalToken,
  });
  const llm = new LlmClientGateway(
    createLlmClient({ baseUrl: config.llmBaseUrl, bearerToken: config.llmBearerToken }),
  );

  return {
    extractPayslip: new ExtractPayslip(payroll, llm),
    answerQuestion: new AnswerQuestion(payroll, llm),
    explainComponent: new ExplainComponent(payroll, llm),
    simulateTax: new SimulateTax(payroll),
    buildChecklist: new BuildChecklist(payroll),
    internalToken: config.internalToken,
  };
}
