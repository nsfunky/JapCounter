import { useState, useEffect } from 'react';
import { Plus, X, Sparkles } from 'lucide-react';
import { getMantras, addCustomMantra, deleteCustomMantra, getMantraCount } from '../mantras';
import { toast } from 'sonner';
import './MantraList.css';

export default function MantraList({ onSelectMantra }) {
  const [mantras, setMantras] = useState([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRepeatCount, setNewRepeatCount] = useState('108');

  useEffect(() => {
    setMantras(getMantras());
  }, []);

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error('Please enter a mantra title');
      return;
    }
    const count = parseInt(newRepeatCount, 10);
    if (isNaN(count) || count < 1) {
      toast.error('Please enter a valid repeat count');
      return;
    }
    const newMantra = addCustomMantra(newTitle.trim(), count);
    setMantras(prev => [...prev, newMantra]);
    setNewTitle('');
    setNewRepeatCount('108');
    setShowAddDialog(false);
    toast.success(`Added "${newTitle.trim()}" mantra`);
  };

  const handleDelete = (e, mantra) => {
    e.stopPropagation();
    const updated = deleteCustomMantra(mantra.id);
    setMantras(updated);
    toast.success(`Removed "${mantra.title}"`);
  };

  const omSymbol = '🕉️';

  return (
    <div className="mantra-list">
      <div className="mantra-list-header">
        <div>
          <h2 className="mantra-list-title">Your Mantras</h2>
          <p className="mantra-list-subtitle">Select a mantra to begin counting</p>
        </div>
        <button className="btn-add-custom" onClick={() => setShowAddDialog(true)}>
          <Plus size={18} />
          Add Custom
        </button>
      </div>

      <div className="mantra-grid">
        {mantras.map((mantra) => {
          const count = getMantraCount(mantra.id);
          return (
            <button
              key={mantra.id}
              className="mantra-card"
              onClick={() => onSelectMantra(mantra)}
            >
              <div className="mantra-card-top">
                <span className="mantra-om">{omSymbol}</span>
                {mantra.isCustom && (
                  <div className="mantra-card-actions">
                    <span className="custom-badge">Custom</span>
                    <button
                      className="btn-delete-mantra"
                      onClick={(e) => handleDelete(e, mantra)}
                      title="Delete mantra"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
              <h3 className="mantra-card-title">{mantra.title}</h3>
              <div className="mantra-card-info">
                <span className="mantra-target">Target: {mantra.repeatCount}</span>
                {count > 0 && (
                  <span className="mantra-progress">Done: {count}</span>
                )}
              </div>
              <p className="mantra-card-cta">
                <Sparkles size={14} />
                Tap to start counting
              </p>
            </button>
          );
        })}
      </div>

      {/* Add Custom Dialog */}
      {showAddDialog && (
        <div className="dialog-overlay" onClick={() => setShowAddDialog(false)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Add Custom Mantra</h3>
              <button className="dialog-close" onClick={() => setShowAddDialog(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddCustom}>
              <div className="dialog-body">
                <div className="form-group">
                  <label htmlFor="mantra-title">Mantra Title</label>
                  <input
                    id="mantra-title"
                    type="text"
                    placeholder="e.g., Om Shri Ganeshaya Namah"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="repeat-count">Repeat Count</label>
                  <input
                    id="repeat-count"
                    type="number"
                    min="1"
                    placeholder="108"
                    value={newRepeatCount}
                    onChange={(e) => setNewRepeatCount(e.target.value)}
                  />
                </div>
              </div>
              <div className="dialog-footer">
                <button type="button" className="btn-cancel" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-add">
                  Add Mantra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
