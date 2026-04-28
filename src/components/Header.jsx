import { useAuth } from '../AuthContext';
import { ArrowLeft, BarChart3, LogOut } from 'lucide-react';
import './Header.css';

export default function Header({ title, showBack, showStats, onBack, onStatsClick }) {
  const { signOut, user } = useAuth();

  return (
    <header className="app-header">
      <div className="header-content">
        <div className="header-left">
          {showBack ? (
            <button className="header-btn" onClick={onBack} title="Go back">
              <ArrowLeft size={20} />
            </button>
          ) : (
            <img src="/lotus.svg" alt="Lotus" className="header-lotus" />
          )}
          <h1 className="header-title">{title || 'Mantra Counter'}</h1>
        </div>
        <div className="header-right">
          {user && (
            <span className="header-user-name">
              {user.displayName}
            </span>
          )}
          {showStats && (
            <button className="header-btn" onClick={onStatsClick} title="Statistics">
              <BarChart3 size={20} />
            </button>
          )}
          <button className="header-btn header-logout" onClick={signOut} title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
