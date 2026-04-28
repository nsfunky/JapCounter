import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';
import { LogIn, Loader2 } from 'lucide-react';
import './LoginPage.css';

export default function LoginPage() {
  const { signIn, signInWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showNameForm, setShowNameForm] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      toast.success('Welcome! Signed in successfully');
    } catch {
      // Fall back to name-based sign in
      setShowNameForm(true);
      setIsLoading(false);
    }
  };

  const handleNameSignIn = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    setIsLoading(true);
    try {
      await signIn(name.trim(), email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '')}@japkaro.app`);
      toast.success(`Welcome, ${name.trim()}! 🙏`);
    } catch {
      toast.error('Sign in failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <img src="/lotus.svg" alt="Lotus" className="login-lotus" />
          <h1 className="login-title">Mantra Counter</h1>
          <p className="login-subtitle">Track your spiritual journey with mindful counting</p>
        </div>

        <div className="login-card">
          <div className="login-card-header">
            <h2>Welcome</h2>
            <p>Sign in to start counting your mantras and track your progress</p>
          </div>

          {!showNameForm ? (
            <div className="login-buttons">
              <button
                className="btn-google"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="spin-icon" size={20} />
                    Signing in...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="20" height="20" className="google-icon">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Sign in with Google
                  </>
                )}
              </button>

              <div className="divider">
                <span>or</span>
              </div>

              <button
                className="btn-name"
                onClick={() => setShowNameForm(true)}
              >
                <LogIn size={20} />
                Sign in with Name
              </button>
            </div>
          ) : (
            <form className="name-form" onSubmit={handleNameSignIn}>
              <div className="form-group">
                <label htmlFor="name">Your Name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email (optional)</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="btn-continue"
                disabled={isLoading || !name.trim()}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="spin-icon" size={20} />
                    Signing in...
                  </>
                ) : (
                  'Continue'
                )}
              </button>
              <button
                type="button"
                className="btn-back-login"
                onClick={() => setShowNameForm(false)}
              >
                ← Back
              </button>
            </form>
          )}
        </div>

        <p className="login-footer-text">by Nishant</p>
      </div>
    </div>
  );
}
