import type { LoginRequest } from '@arthsaathi/contracts';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';
import { useServices } from '../providers/ServicesContext';

/** Login mutation: runs the use case, updates auth state, lands on the dashboard. */
export function useLogin() {
  const services = useServices();
  const auth = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (req: LoginRequest) => services.loginUser(req),
    onSuccess: (res) => {
      auth.login(res.accessToken);
      navigate('/', { replace: true });
    },
  });
}
