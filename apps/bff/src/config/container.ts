import { HttpAdvisorGateway } from '../adapters/outbound/http/http-advisor-gateway';
import { HttpIdentityGateway } from '../adapters/outbound/http/http-identity-gateway';
import { HttpPayrollGateway } from '../adapters/outbound/http/http-payroll-gateway';
import { AskQuestion } from '../application/usecases/ask-question';
import { BuildChecklist } from '../application/usecases/build-checklist';
import { ExplainComponent } from '../application/usecases/explain-component';
import { GetDeclarations } from '../application/usecases/get-declarations';
import { GetPayrollRecords } from '../application/usecases/get-payroll-records';
import { LoginUser } from '../application/usecases/login-user';
import { SaveDeclaration } from '../application/usecases/save-declaration';
import { SimulateTax } from '../application/usecases/simulate-tax';
import { UploadPayslip } from '../application/usecases/upload-payslip';
import type { Container } from '../app';

export interface BffConfig {
  internalToken: string;
  identityUrl: string;
  payrollUrl: string;
  advisorUrl: string;
}

/** Composition root: wire HTTP gateways (identity injection lives here) into use cases. */
export function buildContainer(config: BffConfig): Container {
  const identity = new HttpIdentityGateway({
    baseUrl: config.identityUrl,
    internalToken: config.internalToken,
  });
  const payroll = new HttpPayrollGateway({
    baseUrl: config.payrollUrl,
    internalToken: config.internalToken,
  });
  const advisor = new HttpAdvisorGateway({
    baseUrl: config.advisorUrl,
    internalToken: config.internalToken,
  });

  return {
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
  };
}
