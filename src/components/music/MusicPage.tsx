import { useEffect, useRef, useState } from 'react';
import { usePianoSynth } from '../piano/usePianoSynth';
import { playReturnChord } from '../returnSound';
import huangAudioUrl from '../../../huang.mp3';

const NOTE_COLORS = [
    '#9C1709', '#DB2412', '#006FFF', '#B66AEB', '#CE4CE5', '#2F8508',
    '#AA3AD6', '#F0C30E', '#BF5FEB', '#EEA11F', '#834AAB', '#E775EC',
];
const START_TIME = 117;
const END_TIME = 147;

interface MusicPageProps {
    onBack: () => void;
}

export default function MusicPage({ onBack }: MusicPageProps) {
    const [isReturning, setIsReturning] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [activeColors, setActiveColors] = useState<string[]>([]);
    const backTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const returnSoundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const clearColorsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const restartFromStartRef = useRef(true);
    const synth = usePianoSynth();

    useEffect(() => {
        return () => {
            if (backTimer.current) clearTimeout(backTimer.current);
            if (returnSoundTimer.current) clearTimeout(returnSoundTimer.current);
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            if (clearColorsTimer.current) clearTimeout(clearColorsTimer.current);
            audioRef.current?.pause();
            void audioContextRef.current?.close();
        };
    }, []);

    const updateColors = () => {
        const analyser = analyserRef.current;
        if (!analyser) return;
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        const bands = NOTE_COLORS.map((_, index) => {
            const minFrequency = 80;
            const maxFrequency = 5000;
            const startFrequency = minFrequency * Math.pow(maxFrequency / minFrequency, index / NOTE_COLORS.length);
            const endFrequency = minFrequency * Math.pow(maxFrequency / minFrequency, (index + 1) / NOTE_COLORS.length);
            const binWidth = (audioContextRef.current?.sampleRate ?? 44100) / (analyser.fftSize || 2048);
            const start = Math.max(0, Math.floor(startFrequency / binWidth));
            const end = Math.min(data.length, Math.max(start + 1, Math.ceil(endFrequency / binWidth)));
            const average = data.slice(start, end).reduce((sum, value) => sum + value, 0) / (end - start);
            return { index, average };
        });
        const nextColors = bands
            .filter(({ average }) => average > 24)
            .sort((first, second) => second.average - first.average)
            .slice(0, 3)
            .map(({ index }) => NOTE_COLORS[index]);
        setActiveColors(nextColors);
        animationFrameRef.current = requestAnimationFrame(updateColors);
    };

    const handlePlay = async () => {
        if (isPlaying) {
            audioRef.current?.pause();
            setIsPlaying(false);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
                animationFrameRef.current = null;
            }
            clearColorsTimer.current = setTimeout(() => setActiveColors([]), 200);
            return;
        }

        const isNewAudio = !audioRef.current;
        const audio = audioRef.current ?? new Audio(huangAudioUrl);
        audioRef.current = audio;
        if (isNewAudio || restartFromStartRef.current) {
            audio.currentTime = START_TIME;
            restartFromStartRef.current = false;
        }
        audio.onended = () => {
            setIsPlaying(false);
            setActiveColors([]);
        };
        audio.ontimeupdate = () => {
            if (audio.currentTime >= END_TIME) {
                audio.pause();
                audio.currentTime = START_TIME;
                restartFromStartRef.current = true;
                setIsPlaying(false);
                if (animationFrameRef.current) {
                    cancelAnimationFrame(animationFrameRef.current);
                    animationFrameRef.current = null;
                }
                setActiveColors([]);
            }
        };

        if (!audioContextRef.current) {
            const context = new AudioContext();
            const analyser = context.createAnalyser();
            analyser.fftSize = 2048;
            const source = context.createMediaElementSource(audio);
            source.connect(analyser);
            analyser.connect(context.destination);
            audioContextRef.current = context;
            analyserRef.current = analyser;
        }
        if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
        await audio.play();
        setIsPlaying(true);
        if (!animationFrameRef.current) updateColors();
    };

    const handleBack = () => {
        if (isReturning) return;
        setIsReturning(true);
        returnSoundTimer.current = playReturnChord(synth);
        backTimer.current = setTimeout(onBack, 1000);
    };

    return (
        <div className="fixed inset-0 overflow-hidden bg-black">
            <button
                type="button"
                onClick={handleBack}
                disabled={isReturning}
                className="relative absolute left-6 top-6 z-30 overflow-hidden border-2 border-[#006FFF] bg-[#006FFFcc] px-6 py-2 text-lg font-semibold text-white shadow-[0_0_18px_#006FFF99] transition-colors duration-300 hover:brightness-125 disabled:cursor-wait"
            >
                {isReturning && (
                    <span
                        aria-hidden
                        className="absolute inset-0 origin-left bg-[#9edcff]"
                        style={{ animation: 'returnSweep 1000ms linear forwards' }}
                    />
                )}
                <span className="relative z-10">返回</span>
            </button>

            <button
                type="button"
                onClick={handlePlay}
                className="absolute bottom-12 left-1/2 z-10 -translate-x-1/2 border-2 border-white px-10 py-4 text-xl font-semibold text-white transition-colors duration-300 hover:bg-white hover:text-black"
            >
                {isPlaying ? '暫停' : '播放'}
            </button>

            {activeColors.map((color, index) => (
                <div
                    key={`${color}-${index}`}
                    aria-hidden
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background: `radial-gradient(circle at ${35 + index * 15}% ${45 + (index % 2) * 18}%, ${color}99 0%, ${color}45 32%, ${color}12 100%)`,
                        mixBlendMode: 'screen',
                    }}
                />
            ))}

            <style>{`
        @keyframes returnSweep {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
      `}</style>
        </div>
    );
}