import { createBaseClient } from '../adapters/http/base-client';
import { HttpAdvisorGateway } from '../adapters/http/http-advisor-gateway';
import { HttpAuthGateway } from '../adapters/http/http-auth-gateway';
import { HttpPayrollGateway } from '../adapters/http/http-payroll-gateway';
import { LocalStorageTokenStore } from '../adapters/storage/local-storage-token-store';
import type { TokenStore } from '../core/ports/token-store';
import { askQuestion } from '../core/usecases/ask-question';
import { buildChecklist } from '../core/usecases/build-checklist';
import { explainComponent } from '../core/usecases/explain-component';
import { getDeclarations } from '../core/usecases/get-declarations';
import { getPayrollRecords } from '../core/usecases/get-payroll-records';
import { loginUser } from '../core/usecases/login-user';
import { saveDeclaration } from '../core/usecases/save-declaration';
import { simulateTax } from '../core/usecases/simulate-tax';
import { uploadPayslip } from '../core/usecases/upload-payslip';
import { env } from './env';

export interface Services {
  tokens: TokenStore;
  loginUser: ReturnType<typeof loginUser>;
  getPayrollRecords: ReturnType<typeof getPayrollRecords>;
  uploadPayslip: ReturnType<typeof uploadPayslip>;
  askQuestion: ReturnType<typeof askQuestion>;
  explainComponent: ReturnType<typeof explainComponent>;
  simulateTax: ReturnType<typeof simulateTax>;
  getDeclarations: ReturnType<typeof getDeclarations>;
  saveDeclaration: ReturnType<typeof saveDeclaration>;
  buildChecklist: ReturnType<typeof buildChecklist>;
}

/** Composition root: wire HTTP + localStorage adapters into the use cases. */
export function buildContainer(): Services {
  const tokens = new LocalStorageTokenStore();
  const client = createBaseClient({ baseUrl: env.BFF_URL, tokens });
  const auth = new HttpAuthGateway(client);
  const payroll = new HttpPayrollGateway(client);
  const advisor = new HttpAdvisorGateway(client);

  return {
    tokens,
    loginUser: loginUser({ auth, tokens }),
    getPayrollRecords: getPayrollRecords({ payroll }),
    uploadPayslip: uploadPayslip({ advisor }),
    askQuestion: askQuestion({ advisor }),
    explainComponent: explainComponent({ advisor }),
    simulateTax: simulateTax({ advisor }),
    getDeclarations: getDeclarations({ payroll }),
    saveDeclaration: saveDeclaration({ payroll }),
    buildChecklist: buildChecklist({ advisor }),
  };
}
