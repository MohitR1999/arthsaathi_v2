import type { QaRequest } from '@arthsaathi/contracts';
import { useMutation } from '@tanstack/react-query';
import { useServices } from '../providers/ServicesContext';

/** Ask mutation: a grounded answer is returned, never cached (one-shot per question). */
export function useAskQuestion() {
  const services = useServices();
  return useMutation({
    mutationFn: (req: QaRequest) => services.askQuestion(req),
  });
}
