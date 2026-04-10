// src/ui.ts
import { setHarmonic, setMasterLevel, getAnalyzerData, noteOn, noteOff } from './audio.ts';

export function setupUI() {
  // Sliders
  const h1 = document.getElementById('h1') as HTMLInputElement;
  const h2 = document.getElementById('h2') as HTMLInputElement;
  const h3 = document.getElementById('h3') as HTMLInputElement;
  const h4 = document.getElementById('h4') as HTMLInputElement;
  const amp = document.getElementById('amp') as HTMLInputElement;

  h1.addEventListener('input', (e) => setHarmonic(0, parseFloat((e.target as HTMLInputElement).value)));
  h2.addEventListener('input', (e) => setHarmonic(1, parseFloat((e.target as HTMLInputElement).value)));
  h3.addEventListener('input', (e) => setHarmonic(2, parseFloat((e.target as HTMLInputElement).value)));
  h4.addEventListener('input', (e) => setHarmonic(3, parseFloat((e.target as HTMLInputElement).value)));
  amp.addEventListener('input', (e) => setMasterLevel(parseFloat((e.target as HTMLInputElement).value)));

  // Canvas Analyzer
  const canvas = document.getElementById('waveform') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  
  // Resize canvas exactly to its display size
  const rect = canvas.parentElement!.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;

  const dataArray = new Uint8Array(2048);

  function draw() {
    requestAnimationFrame(draw);

    getAnalyzerData(dataArray);

    ctx.fillStyle = '#0a140a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#e4ffa5'; // Accent color
    ctx.beginPath();

    const sliceWidth = canvas.width * 1.0 / 2048;
    let x = 0;

    for (let i = 0; i < 2048; i++) {
      const v = dataArray[i] / 128.0;
      const y = v * canvas.height / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
  }

  draw();
  setupKeyboard();
}

// Generate Piano Keyboard
function setupKeyboard() {
  const keyboardEl = document.getElementById('keyboard')!;
  
  // 2 octaves (C3 to C5 approx)
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const startOctave = 3;
  const numKeys = 25; // 2 octaves + 1 note
  
  let layoutHTML = '';
  // White keys rendering first
  let whiteKeyIndex = 0;
  const whiteKeys = [];
  const blackKeys = [];

  for (let i = 0; i < numKeys; i++) {
    const noteName = notes[i % 12];
    const octave = startOctave + Math.floor(i / 12);
    const isBlack = noteName.includes('#');
    
    // Calculate frequency: A4 = 440Hz -> noteName + octave
    const freq = noteFreq(i + 48); // MIDI note 48 = C3

    if (isBlack) {
      blackKeys.push({ name: noteName, octave, freq, index: i, leftPercent: (whiteKeyIndex) * (100 / 15) });
    } else {
      whiteKeys.push({ name: noteName, octave, freq, index: i });
      whiteKeyIndex++;
    }
  }

  whiteKeys.forEach(key => {
    layoutHTML += `<div class="key white" data-note="${key.index}" data-freq="${key.freq}"></div>`;
  });

  keyboardEl.innerHTML = layoutHTML;

  // Add black keys absolutely positioned
  blackKeys.forEach(key => {
    const blackKeyEl = document.createElement('div');
    blackKeyEl.className = 'key black';
    blackKeyEl.dataset.note = key.index.toString();
    blackKeyEl.dataset.freq = key.freq.toString();
    blackKeyEl.style.left = `${key.leftPercent}%`;
    keyboardEl.appendChild(blackKeyEl);
  });

  // Event Listeners
  const allKeys = keyboardEl.querySelectorAll('.key');
  
  const handleMouseDown = (e: Event) => {
    const el = e.target as HTMLElement;
    if (el.classList.contains('active')) return;
    
    const note = parseInt(el.dataset.note!);
    const freq = parseFloat(el.dataset.freq!);
    el.classList.add('active');
    // velocity roughly mapped, Csound was --midi-velocity-amp=5
    noteOn(freq, 0.8, note);
  };

  const handleMouseUp = (e: Event) => {
    const el = e.target as HTMLElement;
    const note = parseInt(el.dataset.note!);
    el.classList.remove('active');
    noteOff(note);
  };

  const handleMouseLeave = (e: Event) => {
    const el = e.target as HTMLElement;
    if (el.classList.contains('active')) {
      const note = parseInt(el.dataset.note!);
      el.classList.remove('active');
      noteOff(note);
    }
  };

  allKeys.forEach(key => {
    key.addEventListener('mousedown', handleMouseDown);
    key.addEventListener('mouseup', handleMouseUp);
    key.addEventListener('mouseleave', handleMouseLeave);
    
    // Touch support
    key.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleMouseDown(e);
    });
    key.addEventListener('touchend', (e) => {
      e.preventDefault();
      handleMouseUp(e);
    });
  });
}

function noteFreq(midiNote: number) {
  return 440 * Math.pow(2, (midiNote - 69) / 12);
}
