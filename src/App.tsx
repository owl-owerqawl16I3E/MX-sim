import { useState } from 'react';
import LoadingScreen from '@/components/LoadingScreen';
import HomePage from '@/components/HomePage';
import PianoPage from '@/components/piano/PianoPage';
import MusicPage from '@/components/music/MusicPage';

type Stage = 'loading' | 'home' | 'piano' | 'music';

function App() {
  const [stage, setStage] = useState<Stage>('loading');

  return (
    <div className="relative min-h-screen overflow-hidden bg-black">
      {stage === 'piano' ? (
        <PianoPage onBack={() => setStage('home')} />
      ) : stage === 'music' ? (
        <MusicPage onBack={() => setStage('home')} />
      ) : (
        <>
          <HomePage onEnterExperience={setStage} />
          {stage === 'loading' && (
            <LoadingScreen onComplete={() => setStage('home')} />
          )}
        </>
      )}
    </div>
  );
}

export default App;
