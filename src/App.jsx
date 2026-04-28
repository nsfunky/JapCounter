import { AuthProvider, useAuth } from './AuthContext';
import { Toaster } from 'sonner';
import LoginPage from './components/LoginPage';
import HomePage from './components/HomePage';
import './App.css';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner">
          <img src="/lotus.svg" alt="Loading" className="loading-lotus" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return <HomePage />;
}

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-center"
        richColors
        toastOptions={{
          style: {
            fontFamily: "'Inter', system-ui, sans-serif",
          },
        }}
      />
      <AppContent />
    </AuthProvider>
  );
}

export default App;
