import { useEffect, useRef } from 'react';
import { useAuthStore } from '../stores/auth-store';
import { initializeAuth, onAuthStateChange } from '../services/auth.service';

/** Hook de autenticação — inicializa sessão e monitora mudanças */
export function useAuth() {
  const store = useAuthStore();
  const subRef = useRef<any>(null);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      await initializeAuth();
      if (!mounted) return;

      // Escutar mudanças de sessão
      const { data: { subscription } } = onAuthStateChange(() => {});
      subRef.current = subscription;
    };

    init();

    return () => {
      mounted = false;
      subRef.current?.unsubscribe();
    };
  }, []);

  return store;
}
