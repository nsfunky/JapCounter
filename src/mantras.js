// Preset mantras data
export const PRESET_MANTRAS = [
  { id: 1, title: 'Radha Radha', repeatCount: 108, isCustom: false },
  { id: 2, title: 'Hare Krishna', repeatCount: 108, isCustom: false },
  { id: 3, title: 'Om Namah Shivaya', repeatCount: 108, isCustom: false },
  { id: 4, title: 'Om Mani Padme Hum', repeatCount: 108, isCustom: false },
  { id: 5, title: 'Gayatri Mantra', repeatCount: 108, isCustom: false },
  { id: 6, title: 'Om Gam Ganapataye Namaha', repeatCount: 108, isCustom: false },
  { id: 7, title: 'Om Namo Narayanaya', repeatCount: 108, isCustom: false },
  { id: 8, title: 'Mahamrityunjaya Mantra', repeatCount: 108, isCustom: false },
  { id: 9, title: 'Shanti Mantra', repeatCount: 108, isCustom: false },
  { id: 10, title: 'Durga Mantra', repeatCount: 108, isCustom: false },
];

// Storage keys
const STORAGE_KEYS = {
  MANTRAS: 'japkaro_mantras',
  COUNTS: 'japkaro_counts',
  DAILY_COUNTS: 'japkaro_daily_counts',
  DAILY_DATE: 'japkaro_daily_date',
  TOTAL_COUNTS: 'japkaro_total_counts',
};

// Get all mantras (preset + custom)
export function getMantras() {
  const saved = localStorage.getItem(STORAGE_KEYS.MANTRAS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [...PRESET_MANTRAS];
    }
  }
  return [...PRESET_MANTRAS];
}

// Save mantras
export function saveMantras(mantras) {
  localStorage.setItem(STORAGE_KEYS.MANTRAS, JSON.stringify(mantras));
}

// Add custom mantra
export function addCustomMantra(title, repeatCount = 108) {
  const mantras = getMantras();
  const newMantra = {
    id: Date.now(),
    title,
    repeatCount,
    isCustom: true,
  };
  mantras.push(newMantra);
  saveMantras(mantras);
  return newMantra;
}

// Delete custom mantra
export function deleteCustomMantra(id) {
  const mantras = getMantras().filter(m => m.id !== id);
  saveMantras(mantras);
  return mantras;
}

// Get count for a specific mantra
export function getMantraCount(mantraId) {
  const counts = getAllCounts();
  return counts[mantraId] || 0;
}

// Get all counts
export function getAllCounts() {
  const saved = localStorage.getItem(STORAGE_KEYS.COUNTS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return {};
    }
  }
  return {};
}

// Increment mantra count
export function incrementMantraCount(mantraId) {
  const counts = getAllCounts();
  counts[mantraId] = (counts[mantraId] || 0) + 1;
  localStorage.setItem(STORAGE_KEYS.COUNTS, JSON.stringify(counts));

  // Also update daily and total
  updateDailyCount();
  updateTotalCount();

  return counts[mantraId];
}

// Reset mantra count
export function resetMantraCount(mantraId) {
  const counts = getAllCounts();
  counts[mantraId] = 0;
  localStorage.setItem(STORAGE_KEYS.COUNTS, JSON.stringify(counts));
  return 0;
}

// Daily counts
function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

export function getDailyCount() {
  const savedDate = localStorage.getItem(STORAGE_KEYS.DAILY_DATE);
  const today = getTodayDate();

  if (savedDate !== today) {
    localStorage.setItem(STORAGE_KEYS.DAILY_DATE, today);
    localStorage.setItem(STORAGE_KEYS.DAILY_COUNTS, '0');
    return 0;
  }

  return parseInt(localStorage.getItem(STORAGE_KEYS.DAILY_COUNTS) || '0', 10);
}

function updateDailyCount() {
  const savedDate = localStorage.getItem(STORAGE_KEYS.DAILY_DATE);
  const today = getTodayDate();

  if (savedDate !== today) {
    localStorage.setItem(STORAGE_KEYS.DAILY_DATE, today);
    localStorage.setItem(STORAGE_KEYS.DAILY_COUNTS, '1');
  } else {
    const current = parseInt(localStorage.getItem(STORAGE_KEYS.DAILY_COUNTS) || '0', 10);
    localStorage.setItem(STORAGE_KEYS.DAILY_COUNTS, String(current + 1));
  }
}

export function getTotalCount() {
  return parseInt(localStorage.getItem(STORAGE_KEYS.TOTAL_COUNTS) || '0', 10);
}

function updateTotalCount() {
  const current = getTotalCount();
  localStorage.setItem(STORAGE_KEYS.TOTAL_COUNTS, String(current + 1));
}

export function resetDailyCounts() {
  localStorage.setItem(STORAGE_KEYS.DAILY_COUNTS, '0');
  localStorage.setItem(STORAGE_KEYS.DAILY_DATE, getTodayDate());
}

// Get statistics
export function getStatistics() {
  return {
    dailyCount: getDailyCount(),
    totalCount: getTotalCount(),
  };
}
