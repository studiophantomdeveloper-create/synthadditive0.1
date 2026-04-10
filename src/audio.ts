// src/audio.ts

let audioCtx: AudioContext;
let masterGain: GainNode;
let analyzer: AnalyserNode;

// Envelope params (madsr 0.05, 0.2, 0.7, 0.3)
const ENV_A = 0.05;
const ENV_D = 0.2;
const ENV_S = 0.7;
const ENV_R = 0.3;

// State
let harmonics = [1.0, 0.05, 0.0, 0.38];
let masterLevel = 0.3;

// Active notes tracking
const activeNotes = new Map<number, {
  oscillators: OscillatorNode[],
  gainNode: GainNode
}>();

export async function initAudio() {
  audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  analyzer = audioCtx.createAnalyser();
  analyzer.fftSize = 2048; // dispfft 1024 equivalent

  masterGain = audioCtx.createGain();
  masterGain.gain.value = masterLevel;

  masterGain.connect(analyzer);
  analyzer.connect(audioCtx.destination);
}

export function setHarmonic(index: number, value: number) {
  if (index >= 0 && index < 4) {
    harmonics[index] = value;
    // We don't dynamically update active notes here to keep it simple, 
    // but in a real synth we'd keep track of oscillator gains and update them.
  }
}

export function setMasterLevel(value: number) {
  masterLevel = value;
  if (masterGain) {
    masterGain.gain.setTargetAtTime(value, audioCtx.currentTime, 0.01);
  }
}

export function getAnalyzerData(dataArray: any) {
  if (!analyzer) return;
  analyzer.getByteTimeDomainData(dataArray);
}

export function noteOn(frequency: number, velocity: number, noteId: number) {
  if (!audioCtx) return;
  if (activeNotes.has(noteId)) return; // Prevent duplicate triggers

  const now = audioCtx.currentTime;
  
  // Note specific gain for Envelope
  const noteGain = audioCtx.createGain();
  noteGain.gain.setValueAtTime(0, now);
  // Attack
  noteGain.gain.linearRampToValueAtTime(velocity, now + ENV_A);
  // Decay leading to Sustain
  noteGain.gain.linearRampToValueAtTime(velocity * ENV_S, now + ENV_A + ENV_D);
  
  noteGain.connect(masterGain);

  const oscillators: OscillatorNode[] = [];

  // Create 4 oscillators
  for (let i = 0; i < 4; i++) {
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency * (i + 1), now);
    
    const hGain = audioCtx.createGain();
    hGain.gain.setValueAtTime(harmonics[i], now);
    
    osc.connect(hGain);
    hGain.connect(noteGain);
    
    osc.start();
    oscillators.push(osc);
  }

  activeNotes.set(noteId, { oscillators, gainNode: noteGain });
}

export function noteOff(noteId: number) {
  if (!audioCtx) return;
  const note = activeNotes.get(noteId);
  if (!note) return;

  const now = audioCtx.currentTime;
  
  // Release
  note.gainNode.gain.cancelScheduledValues(now);
  note.gainNode.gain.setValueAtTime(note.gainNode.gain.value, now);
  note.gainNode.gain.linearRampToValueAtTime(0, now + ENV_R);

  // Stop oscillators after release
  note.oscillators.forEach(osc => {
    osc.stop(now + ENV_R);
  });

  // Remove from map
  setTimeout(() => {
    note.gainNode.disconnect();
    activeNotes.delete(noteId);
  }, ENV_R * 1000 + 100);
}
