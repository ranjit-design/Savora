import React, { createContext, useContext, useEffect, useState } from 'react';
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { user: clerkUser, isLoaded, isSignedIn } = useUser();
  const { getToken, signOut: clerkSignOut } = useClerkAuth();

  const [user, setUser] = useState(null);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState(null);

  useEffect(() => {
    let isMounted = true;

    if (isLoaded && isSignedIn && clerkUser) {
      getToken().then((token) => {
        if (!isMounted) return;
        const userObj = { 
          name: clerkUser.fullName || clerkUser.firstName || 'User', 
          email: clerkUser.primaryEmailAddress?.emailAddress,
          role: clerkUser.publicMetadata?.role || clerkUser.unsafeMetadata?.role || 'CUSTOMER',
          accessToken: token,
          refreshToken: null, // Clerk handles refresh automatically
          clerkId: clerkUser.id
        };
        setUser(userObj);
      }).catch(err => {
        console.error("Error getting Clerk token:", err);
      });
    } else if (isLoaded && !isSignedIn) {
      setUser(null);
    }

    return () => { isMounted = false; };
  }, [isLoaded, isSignedIn, clerkUser, getToken]);

  const logout = async () => {
    await clerkSignOut();
    setUser(null);
  };

  const isAuthenticated = !!user;

  // We don't implement login() here anymore, because LoginPage uses Clerk's useSignIn directly
  const login = async () => { throw new Error("Use Clerk's useSignIn directly in components"); };
  const loginWithToken = () => { throw new Error("Clerk handles token persistence"); };

  return (
    <AuthContext.Provider value={{ user, login, loginWithToken, logout, isAuthenticated, redirectAfterLogin, setRedirectAfterLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
