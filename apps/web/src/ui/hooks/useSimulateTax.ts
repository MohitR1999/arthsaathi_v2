import type { SimulateTaxRequest } from '@arthsaathi/contracts';
import { useMutation } from '@tanstack/react-query';
import { useServices } from '../providers/ServicesContext';

export function useSimulateTax() {
  const services = useServices();
  return useMutation({
    mutationFn: (req: SimulateTaxRequest) => services.simulateTax(req),
  });
}
