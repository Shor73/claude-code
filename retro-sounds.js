/**
 * Retro Sound Effects using Web Audio API
 * Oscillator-based sounds for 8-bit style audio
 */

class RetroSounds {
  constructor() {
    this.audioContext = null;
    this.initAudioContext();
  }

  initAudioContext() {
    // Create audio context (compatible with different browsers)
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
  }

  /**
   * Jump Sound - Classic upward beep
   * Frequency sweep from 400Hz to 800Hz
   */
  playJumpSound() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const duration = 0.2;

    // Create oscillator
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Set oscillator properties
    osc.type = 'square'; // Retro square wave
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + duration);

    // Envelope - quick attack, decay
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    // Play sound
    osc.start(now);
    osc.stop(now + duration);
  }

  /**
   * Crash Sound - Lower tone burst
   * Descending frequency from 300Hz to 100Hz
   */
  playCrashSound() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const duration = 0.4;

    // Create oscillator
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Set oscillator properties
    osc.type = 'square'; // Retro square wave
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(100, now + duration);

    // Envelope - quick attack, longer decay
    gainNode.gain.setValueAtTime(0.4, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    // Play sound
    osc.start(now);
    osc.stop(now + duration);
  }

  /**
   * Background Engine Sound - Continuous loop-able tone
   * Pulsing between two frequencies for 8-bit effect
   * Returns oscillator and gain node for manual control
   */
  playEngineSound() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;

    // Create oscillator and gain node
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Set oscillator properties
    osc.type = 'triangle'; // Smoother for engine
    osc.frequency.setValueAtTime(150, now);

    // Create pulsing effect with volume modulation
    gainNode.gain.setValueAtTime(0.15, now);

    // Set up a repeating pulse pattern
    const pulseTime = 0.3;
    for (let i = 0; i < 100; i++) {
      gainNode.gain.setValueAtTime(0.15, now + i * pulseTime);
      gainNode.gain.setValueAtTime(0.05, now + i * pulseTime + pulseTime * 0.5);
    }

    // Start the oscillator (won't stop unless manually stopped)
    osc.start(now);

    // Return controls for manual stop/adjustment
    return {
      oscillator: osc,
      gainNode: gainNode,
      stop: () => {
        const fadeTime = 0.2;
        gainNode.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        osc.stop(ctx.currentTime + fadeTime);
      }
    };
  }

  /**
   * Power-up Sound - Rising chirp
   * Quick upward sweep with bright tone
   */
  playPowerUpSound() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const duration = 0.3;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(1000, now + duration);

    gainNode.gain.setValueAtTime(0.25, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    osc.start(now);
    osc.stop(now + duration);
  }

  /**
   * Coin Pickup Sound - Bright double beep
   * Two quick ascending tones
   */
  playCoinSound() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;

    // First beep
    this._playBeep(600, 0.1, 0.1, now);

    // Second beep (higher)
    this._playBeep(800, 0.1, 0.1, now + 0.1);
  }

  /**
   * Helper method to play a single beep
   * @private
   */
  _playBeep(frequency, duration, volume, startTime) {
    const ctx = this.audioContext;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(volume, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  /**
   * Explosion Sound - Noise burst (retro arcade style)
   * White noise with envelope
   */
  playExplosionSound() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const duration = 0.5;

    // Create white noise using audio buffer
    const bufferSize = ctx.sampleRate * duration;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      noiseData[i] = Math.random() * 2 - 1;
    }

    // Play noise
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    // Add gain envelope
    const gainNode = ctx.createGain();
    noiseSource.connect(gainNode);
    gainNode.connect(ctx.destination);

    gainNode.gain.setValueAtTime(0.5, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    noiseSource.start(now);
  }

  /**
   * Menu Beep - Simple confirmation sound
   * Single clear tone
   */
  playMenuBeep() {
    const ctx = this.audioContext;
    const now = ctx.currentTime;
    const duration = 0.15;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, now);

    gainNode.gain.setValueAtTime(0.2, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    osc.start(now);
    osc.stop(now + duration);
  }
}

// Create global instance
const retroSounds = new RetroSounds();

// Example usage:
/*
// Play jump sound
retroSounds.playJumpSound();

// Play crash sound
retroSounds.playCrashSound();

// Play engine sound
const engine = retroSounds.playEngineSound();
setTimeout(() => engine.stop(), 2000); // Stop after 2 seconds

// Play coin pickup
retroSounds.playCoinSound();

// Play power-up
retroSounds.playPowerUpSound();

// Play explosion
retroSounds.playExplosionSound();

// Play menu beep
retroSounds.playMenuBeep();
*/
