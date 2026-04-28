import { useState, useEffect } from 'react';
import { Calendar, Trophy, RotateCcw, Target } from 'lucide-react';
import { getStatistics, resetDailyCounts, getDailyCount, getTotalCount } from '../mantras';
import { toast } from 'sonner';
import './Statistics.css';

const MILESTONES = [
  { target: 108, label: '108', icon: '🕉️' },
  { target: 1000, label: '1K', icon: '⭐' },
  { target: 10000, label: '10K', icon: '🌟' },
  { target: 100000, label: '100K', icon: '✨' },
];

export default function Statistics() {
  const [stats, setStats] = useState({ dailyCount: 0, totalCount: 0 });
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setStats(getStatistics());
  }, []);

  const handleResetDaily = () => {
    resetDailyCounts();
    setStats(prev => ({ ...prev, dailyCount: 0 }));
    setShowResetConfirm(false);
    toast.success('Daily count has been reset');
  };

  return (
    <div className="statistics">
      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card stat-card-purple">
          <div className="stat-card-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-label">Today's Count</span>
            <span className="stat-card-value">{stats.dailyCount.toLocaleString()}</span>
          </div>
        </div>

        <div className="stat-card stat-card-orange">
          <div className="stat-card-icon">
            <Trophy size={24} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-label">All-Time Total</span>
            <span className="stat-card-value">{stats.totalCount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Daily Reset */}
      <div className="stat-section">
        <div className="stat-section-header">
          <h3>Daily Reset</h3>
          <button
            className="btn-reset-daily"
            onClick={() => setShowResetConfirm(true)}
          >
            <RotateCcw size={16} />
            Reset Today
          </button>
        </div>
        <p className="stat-section-desc">
          Reset your daily count to start fresh. Your all-time total will not be affected.
        </p>
      </div>

      {/* Milestones */}
      <div className="stat-section">
        <div className="stat-section-header">
          <h3>
            <Target size={18} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            Milestones
          </h3>
        </div>
        <div className="milestones-list">
          {MILESTONES.map((milestone) => {
            const progress = Math.min((stats.totalCount / milestone.target) * 100, 100);
            const achieved = stats.totalCount >= milestone.target;
            return (
              <div key={milestone.target} className={`milestone-item ${achieved ? 'achieved' : ''}`}>
                <div className="milestone-header">
                  <span className="milestone-icon">{milestone.icon}</span>
                  <span className="milestone-label">{milestone.label} Chants</span>
                  {achieved && <span className="milestone-badge">✓ Achieved</span>}
                </div>
                <div className="milestone-bar">
                  <div
                    className="milestone-bar-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="milestone-progress-text">
                  {stats.totalCount.toLocaleString()} / {milestone.target.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="dialog-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Reset Daily Count?</h3>
            </div>
            <div className="dialog-body">
              <p style={{ color: '#6b7280', fontSize: '14px' }}>
                This will reset today's chanting count to 0. Your all-time total will remain unchanged.
              </p>
            </div>
            <div className="dialog-footer">
              <button className="btn-cancel" onClick={() => setShowResetConfirm(false)}>
                Cancel
              </button>
              <button className="btn-add" style={{ background: '#ef4444' }} onClick={handleResetDaily}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
