import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { PropsWithChildren } from 'react';
import type { LocalUser } from '../types';
import * as service from '../services/api';
import { getLocalUser, setLocalUser } from '../lib/localStore';

interface AuthValue {
  user: LocalUser | null;
  signIn(email: string, password: string): Promise<void>;
  signUp(name: string, email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<LocalUser | null>(() => getLocalUser());
  useEffect(() => {
    if (user?.mode !== 'remote') return;
    let current = true;
    void service.currentUser().then((result) => {
      if (!current) return;
      if (result === null) { setUser(null); setLocalUser(null); }
      else if (result) { setUser(result); setLocalUser(result); }
    }).catch(() => undefined);
    return () => { current = false; };
  }, [user?.mode, user?.id]);
  const value = useMemo<AuthValue>(() => ({
    user,
    async signIn(email, password) { const result = await service.login(email, password); setUser(result); },
    async signUp(name, email, password) { const result = await service.register(name, email, password); setUser(result); },
    async signOut() { if (user) await service.logout(user); setLocalUser(null); setUser(null); }
  }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
