interface PianoSynth {
    playNote: (frequency: number, id: number) => void;
    stopNote: (id: number) => void;
}

const B3_FREQUENCY = 246.94;
const E4_FREQUENCY = 329.63;

export function playReturnChord(synth: PianoSynth): ReturnType<typeof setTimeout> {
    synth.playNote(B3_FREQUENCY, B3_FREQUENCY);
    synth.playNote(E4_FREQUENCY, E4_FREQUENCY);

    return setTimeout(() => {
        synth.stopNote(B3_FREQUENCY);
        synth.stopNote(E4_FREQUENCY);
    }, 200);
}