import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { checkUserRole, type AuthState } from "@/lib/auth";

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    isAdmin: false,
    loading: true
  });
  const [roleChecked, setRoleChecked] = useState(false);

  useEffect(() => {
    let isMounted = true;

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;

        setAuthState(prev => ({
          ...prev,
          session,
          user: session?.user ?? null,
          loading: false
        }));

        // Check admin role asynchronously
        if (session?.user) {
          checkUserRole(session.user.id).then(isAdmin => {
            if (isMounted) {
              setAuthState(prev => ({
                ...prev,
                isAdmin
              }));
              setRoleChecked(true);
            }
          });
        } else {
          setAuthState(prev => ({
            ...prev,
            isAdmin: false
          }));
          setRoleChecked(true);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;

      setAuthState(prev => ({
        ...prev,
        session,
        user: session?.user ?? null,
        loading: false
      }));

      if (session?.user) {
        checkUserRole(session.user.id).then(isAdmin => {
          if (isMounted) {
            setAuthState(prev => ({
              ...prev,
              isAdmin
            }));
            setRoleChecked(true);
          }
        });
      } else {
        setRoleChecked(true);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return { ...authState, loading: authState.loading || !roleChecked };
};
