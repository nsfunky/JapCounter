import { useState, useCallback } from 'react';
import Header from './Header';
import Footer from './Footer';
import MantraList from './MantraList';
import MantraCounter from './MantraCounter';
import Statistics from './Statistics';
import './HomePage.css';

export default function HomePage() {
  const [view, setView] = useState('list'); // 'list' | 'counter' | 'stats'
  const [selectedMantra, setSelectedMantra] = useState(null);

  const handleSelectMantra = useCallback((mantra) => {
    setSelectedMantra(mantra);
    setView('counter');
  }, []);

  const handleBack = useCallback(() => {
    setView('list');
    setSelectedMantra(null);
  }, []);

  const handleStatsClick = useCallback(() => {
    setView('stats');
  }, []);

  const getTitle = () => {
    if (view === 'counter' && selectedMantra) return selectedMantra.title;
    if (view === 'stats') return 'Statistics';
    return 'Mantra Counter';
  };

  return (
    <div className="home-page">
      <Header
        title={getTitle()}
        showBack={view !== 'list'}
        showStats={view === 'list'}
        onBack={handleBack}
        onStatsClick={handleStatsClick}
      />

      <main className="home-main">
        {view === 'list' && (
          <MantraList onSelectMantra={handleSelectMantra} />
        )}
        {view === 'counter' && selectedMantra && (
          <MantraCounter mantra={selectedMantra} onBack={handleBack} />
        )}
        {view === 'stats' && (
          <Statistics />
        )}
      </main>

      <Footer />
    </div>
  );
}
