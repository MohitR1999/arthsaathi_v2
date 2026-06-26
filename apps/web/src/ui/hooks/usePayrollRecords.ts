import { useQuery } from '@tanstack/react-query';
import { useServices } from '../providers/ServicesContext';

/** Server state for the caller's payroll records. */
export function usePayrollRecords() {
  const services = useServices();
  return useQuery({
    queryKey: ['payroll', 'records'],
    queryFn: () => services.getPayrollRecords(),
  });
}
