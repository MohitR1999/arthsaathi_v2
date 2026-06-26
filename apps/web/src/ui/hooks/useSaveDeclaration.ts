import type { SaveDeclarationRequest } from '@arthsaathi/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServices } from '../providers/ServicesContext';

/** Save declarations, then refresh the checklist (its statuses depend on them). */
export function useSaveDeclaration() {
  const services = useServices();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (req: SaveDeclarationRequest) => services.saveDeclaration(req),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['checklist'] });
      void queryClient.invalidateQueries({ queryKey: ['declarations'] });
    },
  });
}
