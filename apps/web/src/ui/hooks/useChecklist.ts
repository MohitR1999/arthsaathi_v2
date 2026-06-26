import { useQuery } from '@tanstack/react-query';
import { useServices } from '../providers/ServicesContext';

/** Server state for the investment-proof checklist (derived from declarations + payslip). */
export function useChecklist() {
  const services = useServices();
  return useQuery({
    queryKey: ['checklist'],
    queryFn: () => services.buildChecklist({}),
  });
}
