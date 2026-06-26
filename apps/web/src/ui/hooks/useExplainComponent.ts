import type { ExplainRequest } from '@arthsaathi/contracts';
import { useMutation } from '@tanstack/react-query';
import { useServices } from '../providers/ServicesContext';

export function useExplainComponent() {
  const services = useServices();
  return useMutation({
    mutationFn: (req: ExplainRequest) => services.explainComponent(req),
  });
}
