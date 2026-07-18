import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import TutorialScreen from './src/screens/TutorialScreen';
import DifficultyScreen from './src/screens/DifficultyScreen';
import { GameMode, AIDifficulty } from './src/game-logic/types';

type Screen =
  | { name: 'home' }
  | { name: 'difficulty'; mode: GameMode }
  | { name: 'game'; mode: GameMode; difficulty?: AIDifficulty }
  | { name: 'tutorial' };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {screen.name === 'home' && (
        <HomeScreen
          onStartGame={(mode) => {
            if (mode === 'LOCAL') {
              setScreen({ name: 'game', mode });
            } else {
              setScreen({ name: 'difficulty', mode });
            }
          }}
          onOpenTutorial={() => setScreen({ name: 'tutorial' })}
        />
      )}
      {screen.name === 'difficulty' && (
        <DifficultyScreen
          mode={screen.mode}
          onSelect={(difficulty) => setScreen({ name: 'game', mode: screen.mode, difficulty })}
          onBack={() => setScreen({ name: 'home' })}
        />
      )}
      {screen.name === 'game' && (
        <GameScreen
          mode={screen.mode}
          difficulty={screen.difficulty}
          onExit={() => setScreen({ name: 'home' })}
        />
      )}
      {screen.name === 'tutorial' && (
        <TutorialScreen onBack={() => setScreen({ name: 'home' })} />
      )}
    </SafeAreaProvider>
  );
}
