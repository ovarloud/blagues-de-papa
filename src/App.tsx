import { useEffect, useMemo, useState } from 'react';
import { JOKES } from './data/jokes';
import {
  applyTurnResult,
  createInitialMatchState,
  filterJokes,
  skipCurrentJoke,
  type GameConfig,
  type MatchState,
} from './utils/gameEngine';
import {
  loadConfig,
  loadFavoriteIds,
  loadSeenIds,
  loadSoundEnabled,
  saveConfig,
  saveFavoriteIds,
  saveSeenIds,
  saveSoundEnabled,
} from './utils/storage';
import {
  playBaDumTss,
  playCardFlip,
  playPokerFace,
  playSkip,
  playVictoryFanfare,
  triggerHaptic,
} from './utils/sound';
import { SetupScreen } from './components/SetupScreen';
import { GameScreen } from './components/GameScreen';
import { VictoryScreen } from './components/VictoryScreen';
import { FavoritesModal } from './components/FavoritesModal';
import { HelpInstallModal } from './components/HelpInstallModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type Screen = 'setup' | 'game' | 'victory';

export default function App() {
  const [config, setConfig] = useState<GameConfig>(() => loadConfig());
  const [seenIds, setSeenIds] = useState<string[]>(() => loadSeenIds());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavoriteIds());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundEnabled());

  const [screen, setScreen] = useState<Screen>('setup');
  const [match, setMatch] = useState<MatchState | null>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);

  // Persist user preferences
  useEffect(() => saveConfig(config), [config]);
  useEffect(() => saveSeenIds(seenIds), [seenIds]);
  useEffect(() => saveFavoriteIds(favoriteIds), [favoriteIds]);
  useEffect(() => saveSoundEnabled(soundEnabled), [soundEnabled]);

  // Capture Android / desktop PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const activePool = useMemo(
    () => filterJokes(JOKES, config.selectedCategories, config.includeSpicy),
    [config.selectedCategories, config.includeSpicy]
  );

  const unseenMatchingJokes = useMemo(() => {
    const seenSet = new Set(seenIds);
    return activePool.filter((j) => !seenSet.has(j.id)).length;
  }, [activePool, seenIds]);

  const favoriteJokes = useMemo(() => {
    const favSet = new Set(favoriteIds);
    return JOKES.filter((j) => favSet.has(j.id));
  }, [favoriteIds]);

  const handleToggleFavorite = (jokeId: string) => {
    triggerHaptic('tap');
    setFavoriteIds((prev) =>
      prev.includes(jokeId) ? prev.filter((id) => id !== jokeId) : [jokeId, ...prev]
    );
  };

  const handleStartGame = () => {
    if (activePool.length === 0) return;
    triggerHaptic('tap');
    const normalizedConfig: GameConfig = {
      ...config,
      players: [
        {
          name:
            config.players[0].name.trim() ||
            (config.participantMode === 'teams' ? 'Équipe 1' : 'Joueur 1'),
          avatar: config.players[0].avatar,
        },
        {
          name:
            config.players[1].name.trim() ||
            (config.participantMode === 'teams' ? 'Équipe 2' : 'Joueur 2'),
          avatar: config.players[1].avatar,
        },
      ],
    };
    setConfig(normalizedConfig);
    const { matchState, seenIds: nextSeen } = createInitialMatchState(
      normalizedConfig,
      activePool,
      seenIds
    );
    setSeenIds(nextSeen);
    setMatch(matchState);
    setScreen('game');
  };

  const handleToggleReveal = () => {
    if (!match) return;
    playCardFlip(soundEnabled);
    triggerHaptic('tap');
    setMatch({ ...match, isRevealed: !match.isRevealed });
  };

  const handleSkip = () => {
    if (!match) return;
    playSkip(soundEnabled);
    triggerHaptic('tap');
    const { matchState, seenIds: nextSeen } = skipCurrentJoke(match, activePool, seenIds);
    setSeenIds(nextSeen);
    setMatch(matchState);
  };

  const handleAnswer = (laughed: boolean) => {
    if (!match) return;
    const { matchState, seenIds: nextSeen } = applyTurnResult(
      match,
      laughed,
      activePool,
      seenIds
    );
    setSeenIds(nextSeen);
    setMatch(matchState);

    if (matchState.winnerIndex !== null) {
      playVictoryFanfare(soundEnabled);
      triggerHaptic('victory');
      setScreen('victory');
    } else if (laughed) {
      playBaDumTss(soundEnabled);
      triggerHaptic('laugh');
    } else {
      playPokerFace(soundEnabled);
      triggerHaptic('poker');
    }
  };

  const handleResetSeen = () => {
    triggerHaptic('tap');
    setSeenIds([]);
  };

  const handlePromptInstall = async () => {
    if (!installPromptEvent) return;
    try {
      await installPromptEvent.prompt();
      await installPromptEvent.userChoice;
    } catch {
      // Ignore dismissed or unsupported prompt
    } finally {
      setInstallPromptEvent(null);
    }
  };

  return (
    <>
      {screen === 'setup' && (
        <SetupScreen
          config={config}
          onChangeConfig={setConfig}
          totalMatchingJokes={activePool.length}
          unseenMatchingJokes={unseenMatchingJokes}
          favoriteCount={favoriteIds.length}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onOpenFavorites={() => setShowFavorites(true)}
          onOpenHelp={() => setShowHelp(true)}
          onResetSeen={handleResetSeen}
          onStartGame={handleStartGame}
        />
      )}

      {screen === 'game' && match && (
        <GameScreen
          match={match}
          isFavorite={match.currentJoke ? favoriteIds.includes(match.currentJoke.id) : false}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onToggleReveal={handleToggleReveal}
          onToggleFavorite={() => match.currentJoke && handleToggleFavorite(match.currentJoke.id)}
          onSkip={handleSkip}
          onAnswer={handleAnswer}
          onQuit={() => setScreen('setup')}
        />
      )}

      {screen === 'victory' && match && (
        <VictoryScreen
          match={match}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onRematch={handleStartGame}
          onNewGame={() => setScreen('setup')}
        />
      )}

      {showFavorites && (
        <FavoritesModal
          favorites={favoriteJokes}
          onRemove={handleToggleFavorite}
          onClose={() => setShowFavorites(false)}
        />
      )}

      {showHelp && (
        <HelpInstallModal
          canPromptInstall={Boolean(installPromptEvent)}
          onPromptInstall={handlePromptInstall}
          onClose={() => setShowHelp(false)}
        />
      )}
    </>
  );
}
