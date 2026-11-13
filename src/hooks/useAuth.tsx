import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string) => Promise<{ error: string | null }>;
  verifyOtp: (email: string, token: string) => Promise<{ error: string | null; isAdmin: boolean }>;
  verifyAdminPassword: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ═══════════════════════════════════════════════════════
// 🔐 OWNER CREDENTIALS — ONLY THIS EMAIL CAN ACCESS ADMIN
// ═══════════════════════════════════════════════════════
export const ADMIN_EMAIL = 'khalidsalman7140@gmail.com';
export const ADMIN_PASSWORD = 'khalid salman714094812';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted && session?.user) {
        const email = session.user.email || '';
        // ⚠️ CRITICAL: Only admin email with confirmed admin session gets access
        if (email === ADMIN_EMAIL) {
          const adminConfirmed = sessionStorage.getItem('admin_confirmed');
          if (adminConfirmed === 'true') {
            setUser(mapUser(session.user));
          } else {
            // Admin must verify password each session — clear any stale auth state
            setUser(null);
          }
        } else {
          // ⛔ ANY OTHER EMAIL IS BLOCKED — Not authorized
          setUser(null);
          // Sign them out silently
          supabase.auth.signOut();
        }
      }
      if (mounted) setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_IN' && session?.user) {
        const email = session.user.email || '';
        // ⛔ BLOCK ALL EXCEPT ADMIN — No other email can access dashboard
        if (email !== ADMIN_EMAIL) {
          supabase.auth.signOut();
          setUser(null);
          setLoading(false);
          return;
        }
        // Admin: don't set user here — wait for password confirmation
        setLoading(false);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        sessionStorage.removeItem('admin_confirmed');
        setLoading(false);
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        const email = session.user.email || '';
        if (email === ADMIN_EMAIL && sessionStorage.getItem('admin_confirmed') === 'true') {
          setUser(mapUser(session.user));
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function mapUser(supaUser: {
    id: string;
    email?: string;
    user_metadata?: { name?: string; role?: string; full_name?: string };
  }): User {
    return {
      id: supaUser.id,
      email: supaUser.email || '',
      name: 'الباشمهندس خالد سلمان',
      role: 'admin',
    };
  }

  const login = async (email: string): Promise<{ error: string | null }> => {
    // ⛔ BLOCK: Only admin email allowed to even request OTP
    if (email.toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase()) {
      return { error: 'UNAUTHORIZED' }; // Special code to show custom message
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false }, // Don't create new users
    });
    if (error) return { error: error.message };
    return { error: null };
  };

  const verifyOtp = async (
    email: string,
    token: string
  ): Promise<{ error: string | null; isAdmin: boolean }> => {
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (error) return { error: error.message, isAdmin: false };
    // Must be admin email
    if (data.user?.email !== ADMIN_EMAIL) {
      await supabase.auth.signOut();
      return { error: 'غير مصرح', isAdmin: false };
    }
    return { error: null, isAdmin: true };
  };

  const verifyAdminPassword = async (password: string): Promise<boolean> => {
    if (password !== ADMIN_PASSWORD) return false;
    sessionStorage.setItem('admin_confirmed', 'true');
    const { data } = await supabase.auth.getUser();
    if (data.user) setUser(mapUser(data.user));
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    sessionStorage.removeItem('admin_confirmed');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, verifyOtp, verifyAdminPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
