import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import TutorialScreen from './src/screens/TutorialScreen';
import DifficultyScreen from './src/screens/DifficultyScreen';
import LoginScreen from './src/screens/LoginScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AchievementsScreen from './src/screens/AchievementsScreen';
import PieceShopScreen from './src/screens/PieceShopScreen';
import ChallengesScreen from './src/screens/ChallengesScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import StatsScreen from './src/screens/StatsScreen';
import GameHistoryScreen from './src/screens/GameHistoryScreen';
import AuthService from './src/services/AuthService';
import { GameMode, AIDifficulty } from './src/game-logic/types';
import { Theme } from './src/theme';

type Screen =
  | { name: 'home' }
  | { name: 'difficulty'; mode: GameMode }
  | { name: 'game'; mode: GameMode; difficulty?: AIDifficulty }
  | { name: 'tutorial' }
  | { name: 'profile' }
  | { name: 'achievements' }
  | { name: 'shop' }
  | { name: 'challenges' }
  | { name: 'leaderboard' }
  | { name: 'stats' }
  | { name: 'history' };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [authState, setAuthState] = useState<'loading' | 'loggedOut' | 'loggedIn'>('loading');

  useEffect(() => {
    AuthService.isAuthenticated().then((isAuthed) => {
      setAuthState(isAuthed ? 'loggedIn' : 'loggedOut');
    });
  }, []);

  if (authState === 'loading') {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <View style={{ flex: 1, backgroundColor: Theme.colors.background, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={Theme.colors.accentGold} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (authState === 'loggedOut') {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <LoginScreen
          onLoginSuccess={() => {
            setScreen({ name: 'home' });
            setAuthState('loggedIn');
          }}
        />
      </SafeAreaProvider>
    );
  }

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
          onOpenProfile={() => setScreen({ name: 'profile' })}
          onOpenChallenges={() => setScreen({ name: 'challenges' })}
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
      {screen.name === 'profile' && (
        <ProfileScreen
          onBack={() => setScreen({ name: 'home' })}
          onNavigate={(target) => setScreen({ name: target } as Screen)}
          onLogout={() => {
            setScreen({ name: 'home' });
            setAuthState('loggedOut');
          }}
        />
      )}
      {screen.name === 'achievements' && (
        <AchievementsScreen onBack={() => setScreen({ name: 'profile' })} />
      )}
      {screen.name === 'shop' && (
        <PieceShopScreen onBack={() => setScreen({ name: 'profile' })} />
      )}
      {screen.name === 'challenges' && (
        <ChallengesScreen onBack={() => setScreen({ name: 'home' })} />
      )}
      {screen.name === 'leaderboard' && (
        <LeaderboardScreen onBack={() => setScreen({ name: 'profile' })} />
      )}
      {screen.name === 'stats' && (
        <StatsScreen onBack={() => setScreen({ name: 'profile' })} />
      )}
      {screen.name === 'history' && (
        <GameHistoryScreen onBack={() => setScreen({ name: 'profile' })} />
      )}
    </SafeAreaProvider>
  );
}
