/**
 * speech.js
 * -----------------------------------------------------------------------------
 * Read-aloud for the listening part, using the browser's built-in
 * text-to-speech (works offline on most phones and tablets).
 * Also plays short "correct / wrong" sounds in practice mode.
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

P2.speech = (function () {
  'use strict';

  const synth = window.speechSynthesis || null;
  let englishVoice = null;

  /** Prefer a natural English voice (US/UK) when the device has one. */
  function chooseVoice() {
    if (!synth) return;
    const voices = synth.getVoices();
    const preferred = ['en-US', 'en-GB', 'en-AU', 'en'];
    for (const lang of preferred) {
      const voice = voices.find((v) => v.lang && v.lang.replace('_', '-').startsWith(lang));
      if (voice) { englishVoice = voice; return; }
    }
  }

  if (synth) {
    chooseVoice();
    synth.onvoiceschanged = chooseVoice;
  }

  /**
   * Speaks English text slowly, as a teacher would for P2 children.
   * @param {string} text
   * @param {function} [onEnd] called when speaking has finished
   */
  function speak(text, onEnd) {
    if (!synth || !text) { if (onEnd) onEnd(); return; }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    if (englishVoice) utterance.voice = englishVoice;
    utterance.rate = 0.8;
    utterance.pitch = 1.05;
    if (onEnd) { utterance.onend = onEnd; utterance.onerror = onEnd; }
    synth.speak(utterance);
  }

  function stop() { if (synth) synth.cancel(); }

  // --- Simple sound effects with the Web Audio API --------------------------

  let audioContext = null;

  function tone(frequency, startTime, duration) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.18, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  /** 'good' = rising two notes, 'bad' = low buzz. */
  function effect(kind) {
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioContext.currentTime;
      if (kind === 'good') { tone(660, now, 0.15); tone(880, now + 0.13, 0.22); }
      else { tone(220, now, 0.25); }
    } catch (error) { /* sound is optional */ }
  }

  return { isAvailable: !!synth, speak, stop, effect };
})();
