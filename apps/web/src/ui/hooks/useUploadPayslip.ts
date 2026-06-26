import { useMutation, useQueryClient } from '@tanstack/react-query';
import { fileToBase64 } from '../../adapters/file/read-file';
import { useServices } from '../providers/ServicesContext';

/** Upload mutation: encode the file, POST it, then refresh the dashboard records. */
export function useUploadPayslip() {
  const services = useServices();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const contentBase64 = await fileToBase64(file);
      return services.uploadPayslip({
        filename: file.name,
        mediaType: file.type || 'application/octet-stream',
        contentBase64,
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payroll', 'records'] }),
  });
}
