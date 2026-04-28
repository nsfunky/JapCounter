import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing session
    const savedUser = localStorage.getItem('japkaro_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('japkaro_user');
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (name, email) => {
    const userData = {
      uid: 'user_' + Date.now(),
      displayName: name,
      email: email,
      photoURL: null,
      createdAt: new Date().toISOString()
    };
    setUser(userData);
    localStorage.setItem('japkaro_user', JSON.stringify(userData));
    return userData;
  };

  const signInWithGoogle = async () => {
    // For demo purposes, we'll use a simulated Google sign-in
    // In production, replace with actual Firebase Google auth
    try {
      const { auth, googleProvider } = await import('./firebase.js');
      const { signInWithPopup } = await import('firebase/auth');
      const result = await signInWithPopup(auth, googleProvider);
      const userData = {
        uid: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL,
        createdAt: new Date().toISOString()
      };
      setUser(userData);
      localStorage.setItem('japkaro_user', JSON.stringify(userData));
      return userData;
    } catch (error) {
      // If Firebase fails (demo mode), fall back to name-based sign in
      console.warn('Google sign-in failed, using demo mode:', error.message);
      throw error;
    }
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem('japkaro_user');
  };

  const updateProfile = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('japkaro_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signInWithGoogle, signOut, updateProfile }}>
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
