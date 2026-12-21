/**
 * storage.js
 * -----------------------------------------------------------------------------
 * Saves settings and score history in the browser (localStorage).
 * Every call is wrapped in try/catch: some browsers block storage
 * (private mode, embedded previews) and the app must still work.
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

P2.storage = (function () {
  'use strict';

  const KEYS = {
    settings: 'p2EnglishTest.settings.v1',
    history: 'p2EnglishTest.history.v1',
  };
  const MAX_HISTORY = 60;

  function read(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* ignore */ }
  }

  return {
    loadSettings: (defaults) => Object.assign({}, defaults, read(KEYS.settings, {})),
    saveSettings: (settings) => write(KEYS.settings, settings),
    loadHistory: () => read(KEYS.history, []),
    addHistory: (entry) => {
      const history = read(KEYS.history, []);
      history.unshift(entry);
      write(KEYS.history, history.slice(0, MAX_HISTORY));
    },
    clearHistory: () => write(KEYS.history, []),
  };
})();
