import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, RotateCcw, Volume2 } from 'lucide-react';
import { getMantraCount, incrementMantraCount, resetMantraCount } from '../mantras';
import { toast } from 'sonner';
import './MantraCounter.css';

export default function MantraCounter({ mantra }) {
  const [count, setCount] = useState(0);
  const [isAutoCount, setIsAutoCount] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [lastHeard, setLastHeard] = useState('');
  const [micStatus, setMicStatus] = useState(''); // '', 'listening', 'processing', 'restarting'

  // Use refs to avoid stale closure issues - THIS IS THE KEY FIX
  const recognitionRef = useRef(null);
  const isAutoCountRef = useRef(false);
  const isListeningRef = useRef(false);
  const countRef = useRef(0);
  const restartTimeoutRef = useRef(null);
  const mantraRef = useRef(mantra);

  // Keep refs in sync with state
  useEffect(() => {
    isAutoCountRef.current = isAutoCount;
  }, [isAutoCount]);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  useEffect(() => {
    mantraRef.current = mantra;
  }, [mantra]);

  // Load saved count
  useEffect(() => {
    const saved = getMantraCount(mantra.id);
    setCount(saved);
    countRef.current = saved;
  }, [mantra.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecognition();
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, []);

  const handleIncrement = useCallback(() => {
    const newCount = incrementMantraCount(mantra.id);
    setCount(newCount);
    countRef.current = newCount;

    // Check if target reached
    if (newCount === mantra.repeatCount) {
      toast.success(`🎉 Congratulations! You completed ${mantra.repeatCount} chants of "${mantra.title}"!`);
    }
  }, [mantra.id, mantra.repeatCount, mantra.title]);

  const handleReset = () => {
    resetMantraCount(mantra.id);
    setCount(0);
    countRef.current = 0;
    setShowResetConfirm(false);
    toast.success('Counter reset to 0');
  };

  const handleTap = () => {
    handleIncrement();
  };

  // ===== FIXED SPEECH RECOGNITION =====
  // The original bug: recognition.continuous was false, and the onend handler
  // used a stale closure for isAutoCount. We fix this by:
  // 1. Using continuous = true so recognition doesn't stop after first result
  // 2. Using refs instead of state in callbacks to avoid stale closures
  // 3. Processing ALL results (not just results[0]) for continuous mode
  // 4. Adding robust restart logic with proper error handling

  const createRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition is not supported in your browser. Try Chrome or Edge.');
      return null;
    }

    const recognition = new SpeechRecognition();

    // KEY FIX #1: Set continuous to TRUE so it keeps listening
    recognition.continuous = true;

    // KEY FIX #2: Enable interim results for faster response
    recognition.interimResults = false;

    recognition.lang = 'hi-IN'; // Hindi for better mantra recognition
    recognition.maxAlternatives = 3; // Get multiple alternatives for better matching

    recognition.onstart = () => {
      setIsListening(true);
      isListeningRef.current = true;
      setMicStatus('listening');
    };

    // KEY FIX #3: Process ALL results in continuous mode
    recognition.onresult = (event) => {
      const currentMantra = mantraRef.current;
      const mantraTitle = currentMantra.title.toLowerCase();

      // Create search keywords from mantra title
      const keywords = mantraTitle.split(/\s+/).filter(w => w.length > 2);

      // Process all new results since last check
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          // Check all alternatives for a match
          for (let j = 0; j < result.length; j++) {
            const transcript = result[j].transcript.toLowerCase().trim();
            setLastHeard(transcript);

            // Flexible matching: check if transcript contains the mantra title
            // or if it contains key words from the mantra
            const fullMatch = transcript.includes(mantraTitle);
            const keywordMatch = keywords.length > 0 && keywords.some(kw => transcript.includes(kw));

            // Also check for common mantra sounds/variations
            const soundMatch = checkMantraSound(transcript, currentMantra.title);

            if (fullMatch || keywordMatch || soundMatch) {
              // Count how many times the mantra appears in the transcript
              const occurrences = countOccurrences(transcript, mantraTitle, keywords);
              for (let k = 0; k < Math.max(1, occurrences); k++) {
                incrementMantraCount(currentMantra.id);
                const newCount = getMantraCount(currentMantra.id);
                setCount(newCount);
                countRef.current = newCount;

                if (newCount === currentMantra.repeatCount) {
                  toast.success(`🎉 Completed ${currentMantra.repeatCount} chants of "${currentMantra.title}"!`);
                }
              }
              setMicStatus('listening');
              break; // Found a match in alternatives, no need to check more
            }
          }
        }
      }
    };

    // KEY FIX #4: Robust restart on end - use refs not state
    recognition.onend = () => {
      setIsListening(false);
      isListeningRef.current = false;

      // Only restart if auto-count is still enabled (check ref, not state!)
      if (isAutoCountRef.current) {
        setMicStatus('restarting');
        // Clear any existing restart timeout
        if (restartTimeoutRef.current) {
          clearTimeout(restartTimeoutRef.current);
        }
        // Restart after a small delay
        restartTimeoutRef.current = setTimeout(() => {
          if (isAutoCountRef.current && recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch (e) {
              // If start fails (e.g., already started), create new instance
              console.warn('Restarting recognition with new instance:', e.message);
              const newRecognition = createRecognition();
              if (newRecognition) {
                recognitionRef.current = newRecognition;
                try {
                  newRecognition.start();
                } catch (e2) {
                  console.error('Failed to restart recognition:', e2);
                  setMicStatus('');
                  setIsAutoCount(false);
                  isAutoCountRef.current = false;
                  toast.error('Microphone stopped. Please try again.');
                }
              }
            }
          }
        }, 150);
      } else {
        setMicStatus('');
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);

      if (event.error === 'no-speech') {
        // No speech detected - this is normal, recognition will restart via onend
        setMicStatus('listening');
        return;
      }

      if (event.error === 'aborted') {
        // User or system aborted - don't show error
        return;
      }

      if (event.error === 'not-allowed') {
        toast.error('Microphone access denied. Please allow microphone access in your browser settings.');
        setIsAutoCount(false);
        isAutoCountRef.current = false;
        setMicStatus('');
        return;
      }

      if (event.error === 'network') {
        toast.error('Network error. Speech recognition requires internet connection.');
        // Still try to restart
        return;
      }

      // For other errors, log but don't stop
      console.error('Speech recognition error:', event.error);
    };

    return recognition;
  }, []);

  const startRecognition = useCallback(() => {
    // Stop any existing recognition first
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch { /* ignore */ }
    }

    const recognition = createRecognition();
    if (!recognition) return;

    recognitionRef.current = recognition;

    try {
      recognition.start();
      toast.success('🎤 Microphone enabled! Start chanting...');
    } catch (e) {
      console.error('Failed to start recognition:', e);
      toast.error('Failed to start microphone. Please try again.');
    }
  }, [createRecognition]);

  const stopRecognition = useCallback(() => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch { /* ignore */ }
      recognitionRef.current = null;
    }

    setIsListening(false);
    isListeningRef.current = false;
    setMicStatus('');
    setLastHeard('');
  }, []);

  const toggleAutoCount = useCallback(() => {
    if (isAutoCount) {
      // Turning OFF
      setIsAutoCount(false);
      isAutoCountRef.current = false;
      stopRecognition();
      toast.info('Auto-count disabled');
    } else {
      // Turning ON
      setIsAutoCount(true);
      isAutoCountRef.current = true;
      startRecognition();
    }
  }, [isAutoCount, startRecognition, stopRecognition]);

  const handlePlayAudio = () => {
    if (mantra.isCustom) {
      toast.info('Audio playback is only available for preset mantras');
    } else {
      toast.info('Audio playback feature coming soon!');
    }
  };

  const progress = mantra.repeatCount > 0 ? Math.min((count / mantra.repeatCount) * 100, 100) : 0;
  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="mantra-counter">
      {/* Circular Counter Display */}
      <div className="counter-display">
        <svg className="counter-ring" viewBox="0 0 260 260">
          <circle
            className="counter-ring-bg"
            cx="130"
            cy="130"
            r="120"
            fill="none"
            strokeWidth="8"
          />
          <circle
            className="counter-ring-progress"
            cx="130"
            cy="130"
            r="120"
            fill="none"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 130 130)"
          />
        </svg>
        <div className="counter-inner">
          <span className="counter-number">{count}</span>
          <span className="counter-target">/ {mantra.repeatCount}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar-container">
        <div className="progress-bar">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="progress-text">{Math.round(progress)}%</span>
      </div>

      {/* Tap to Count Button */}
      <button
        className={`btn-tap ${isAutoCount ? 'auto-mode' : ''}`}
        onClick={handleTap}
        disabled={isAutoCount}
      >
        {isAutoCount ? '🎤 Listening...' : '🙏 Tap to Count'}
      </button>

      {/* Auto Count Toggle */}
      <div className="auto-count-section">
        <div className="auto-count-toggle">
          <div className="auto-count-label">
            <span className="auto-count-title">
              {isListening ? <Mic size={18} className="mic-active" /> : <MicOff size={18} />}
              Auto-Count Mode
            </span>
            <span className="auto-count-desc">Listens and counts each time you chant</span>
          </div>
          <button
            className={`toggle-switch ${isAutoCount ? 'active' : ''}`}
            onClick={toggleAutoCount}
            role="switch"
            aria-checked={isAutoCount}
          >
            <span className="toggle-thumb" />
          </button>
        </div>

        {isAutoCount && (
          <div className="mic-status">
            <div className={`mic-indicator ${isListening ? 'active' : ''}`}>
              <span className="mic-dot" />
              <span className="mic-status-text">
                {micStatus === 'listening' && 'Listening... chant now'}
                {micStatus === 'restarting' && 'Restarting...'}
                {micStatus === 'processing' && 'Processing...'}
                {!micStatus && 'Initializing...'}
              </span>
            </div>
            {lastHeard && (
              <p className="last-heard">Last heard: "{lastHeard}"</p>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="counter-actions">
        <button className="btn-action" onClick={handlePlayAudio}>
          <Volume2 size={18} />
          Play Audio
        </button>
        <button
          className="btn-action btn-reset"
          onClick={() => setShowResetConfirm(true)}
        >
          <RotateCcw size={18} />
          Reset
        </button>
      </div>

      {/* Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div className="dialog-overlay" onClick={() => setShowResetConfirm(false)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h3>Reset Counter?</h3>
            </div>
            <div className="dialog-body">
              <p style={{ color: '#6b7280', fontSize: '14px' }}>
                This will reset the count for "{mantra.title}" back to 0. This action cannot be undone.
              </p>
            </div>
            <div className="dialog-footer">
              <button className="btn-cancel" onClick={() => setShowResetConfirm(false)}>
                Cancel
              </button>
              <button className="btn-add" style={{ background: '#ef4444' }} onClick={handleReset}>
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper: Check for common mantra sound variations
function checkMantraSound(transcript, mantraTitle) {
  const title = mantraTitle.toLowerCase();
  const t = transcript.toLowerCase();

  // Map of mantra keywords to common speech recognition outputs
  const soundMap = {
    'radha': ['radha', 'raadha', 'rada', 'raha'],
    'hare krishna': ['hare krishna', 'hari krishna', 'hare krishn', 'harry krishna', 'harey krishna'],
    'om namah shivaya': ['om namah shivaya', 'om nama shivaya', 'om namah shivay', 'om nama shivay', 'namah shivaya'],
    'om mani padme hum': ['om mani padme hum', 'om mani padme', 'mani padme'],
    'gayatri': ['gayatri', 'gayathri', 'gaytri'],
    'ganapataye': ['ganapataye', 'ganapati', 'ganpati', 'ganesh'],
    'narayanaya': ['narayanaya', 'narayan', 'narayana'],
    'mahamrityunjaya': ['mahamrityunjaya', 'maha mrityunjaya', 'mrityunjaya', 'mrityunjay'],
    'shanti': ['shanti', 'shanthi', 'shaanti'],
    'durga': ['durga', 'durgaa'],
    'om': ['om', 'aum', 'ohm'],
  };

  for (const [key, variations] of Object.entries(soundMap)) {
    if (title.includes(key)) {
      if (variations.some(v => t.includes(v))) {
        return true;
      }
    }
  }

  return false;
}

// Helper: Count approximate occurrences of mantra in transcript
function countOccurrences(transcript, mantraTitle, keywords) {
  const t = transcript.toLowerCase();
  const title = mantraTitle.toLowerCase();

  // Try exact title match count
  let count = 0;
  let pos = 0;
  while ((pos = t.indexOf(title, pos)) !== -1) {
    count++;
    pos += title.length;
  }

  if (count > 0) return count;

  // Fall back to keyword counting
  if (keywords.length > 0) {
    const mainKeyword = keywords[0].toLowerCase();
    pos = 0;
    while ((pos = t.indexOf(mainKeyword, pos)) !== -1) {
      count++;
      pos += mainKeyword.length;
    }
  }

  return Math.max(1, count);
}
