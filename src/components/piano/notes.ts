export interface NoteInfo {
  note: string;
  freq: number;
  color: string;
  isBlack: boolean;
  whiteIndex: number;
}

const NOTE_COLORS: Record<string, string> = {
  'C': '#9C1709',
  'C#': '#DB2412',
  'D': '#006FFF',
  'D#': '#B66AEB',
  'E': '#CE4CE5',
  'F': '#2F8508',
  'F#': '#AA3AD6',
  'G': '#F0C30E',
  'G#': '#BF5FEB',
  'A': '#EEA11F',
  'A#': '#834AAB',
  'B': '#E775EC',
};

const BLACK_KEYS = ['C#', 'D#', 'F#', 'G#', 'A#'];

function noteFreq(noteName: string, octave: number): number {
  const semitones: Record<string, number> = {
    C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5,
    'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11,
  };
  const midi = (octave + 1) * 12 + semitones[noteName];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function buildKeyboard(): NoteInfo[] {
  const notes: NoteInfo[] = [];
  let whiteIndex = 0;
  for (let octave = 3; octave <= 4; octave++) {
    const order = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    for (const noteName of order) {
      const isBlack = BLACK_KEYS.includes(noteName);
      notes.push({
        note: `${noteName}${octave}`,
        freq: noteFreq(noteName, octave),
        color: NOTE_COLORS[noteName],
        isBlack,
        whiteIndex: isBlack ? whiteIndex - 1 : whiteIndex,
      });
      if (!isBlack) whiteIndex++;
    }
  }
  return notes;
}

export function getColorForNote(noteName: string): string {
  const letter = noteName.replace(/[0-9]/g, '');
  return NOTE_COLORS[letter] ?? '#000000';
}
