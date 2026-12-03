import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Audio, AVPlaybackSource } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import {
  Pause,
  Play,
  Plus,
  Repeat,
  SkipBack,
  SkipForward,
} from 'lucide-react-native';
import { CozyCat } from './CozyCat';
import { formatDuration } from '../../hooks/useTimer';
import { useMindGridStore } from '../../store/useMindGridStore';

interface PlaylistTrack {
  id: string;
  title: string;
  duration: number;
  source: AVPlaybackSource;
}

const BUILTIN_TRACKS: PlaylistTrack[] = [
  {
    id: 'builtin-cozy-corner',
    title: 'Cozy Corner',
    duration: 8,
    source: require('../../../assets/audio/cozy-corner.wav'),
  },
  {
    id: 'builtin-rainy-notebook',
    title: 'Rainy Notebook',
    duration: 8,
    source: require('../../../assets/audio/rainy-notebook.wav'),
  },
  {
    id: 'builtin-warm-matcha',
    title: 'Warm Matcha',
    duration: 8,
    source: require('../../../assets/audio/warm-matcha.wav'),
  },
];

interface CozyCornerPanelProps {
  compact?: boolean;
}

export function CozyCornerPanel({ compact = false }: CozyCornerPanelProps) {
  const soundEnabled = useMindGridStore((s) => s.settings.soundEnabled);
  const customTracks = useMindGridStore((s) => s.customTracks);
  const addCustomTrack = useMindGridStore((s) => s.addCustomTrack);

  const playlist: PlaylistTrack[] = useMemo(
    () => [
      ...BUILTIN_TRACKS,
      ...customTracks.map((t) => ({
        id: t.id,
        title: t.title,
        duration: 0,
        source: { uri: t.uri },
      })),
    ],
    [customTracks]
  );

  const [now, setNow] = useState(new Date());
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [repeat, setRepeat] = useState(true);
  const [trackSec, setTrackSec] = useState(0);
  const [trackDurationSec, setTrackDurationSec] = useState(8);

  const soundRef = useRef<Audio.Sound | null>(null);
  const safeIndex = trackIndex < playlist.length ? trackIndex : 0;
  const activeTrack = playlist[safeIndex];

  // Clock ticker
  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Load & manage Audio.Sound when active track changes
  useEffect(() => {
    let cancelled = false;

    async function loadTrack() {
      if (soundRef.current) {
        try {
          await soundRef.current.unloadAsync();
        } catch {
          // ignore cleanup errors
        }
        soundRef.current = null;
      }

      setTrackSec(0);
      setTrackDurationSec(activeTrack.duration || 0);

      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });

        const { sound } = await Audio.Sound.createAsync(
          activeTrack.source,
          {
            shouldPlay: isPlaying && soundEnabled,
            isLooping: repeat,
            volume: 0.45,
          },
          (status) => {
            if (!status.isLoaded) return;
            setTrackSec(Math.floor((status.positionMillis ?? 0) / 1000));
            if (status.durationMillis) {
              setTrackDurationSec(Math.floor(status.durationMillis / 1000));
            }
            if (status.didJustFinish && !status.isLooping) {
              setTrackIndex((i) => (i + 1) % playlist.length);
              setTrackSec(0);
            }
          }
        );

        if (cancelled) {
          await sound.unloadAsync();
        } else {
          soundRef.current = sound;
        }
      } catch {
        // Gracefully ignore if browser blocks audio before user gesture
      }
    }

    void loadTrack();

    return () => {
      cancelled = true;
      if (soundRef.current) {
        void soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTrack.id]);

  // Sync play/pause & soundEnabled state with loaded sound
  useEffect(() => {
    const sound = soundRef.current;
    if (!sound) return;

    void (async () => {
      try {
        await sound.setIsLoopingAsync(repeat);
        if (isPlaying && soundEnabled) {
          await sound.playAsync();
        } else {
          await sound.pauseAsync();
        }
      } catch {
        // ignore
      }
    })();
  }, [isPlaying, soundEnabled, repeat]);

  const togglePlay = async () => {
    const nextPlaying = !isPlaying;
    setIsPlaying(nextPlaying);
    const sound = soundRef.current;
    if (sound) {
      try {
        if (nextPlaying && soundEnabled) {
          await sound.playAsync();
        } else {
          await sound.pauseAsync();
        }
      } catch {
        // ignore
      }
    }
  };

  const handleAddSong = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      const cleanName = asset.name.replace(/\.[^/.]+$/, '') || 'Custom Song';
      const newTrack = {
        id: `custom-${Date.now()}`,
        title: cleanName,
        uri: asset.uri,
      };
      const nextIdx = playlist.length;
      addCustomTrack(newTrack);
      setIsPlaying(true);
      setTrackIndex(nextIdx);
    } catch {
      // Ignore picker cancellation/errors
    }
  };

  const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const dayNum = String(now.getDate()).padStart(2, '0');
  const weekday = now.toLocaleString('en-US', { weekday: 'long' });
  const hours = String(now.getHours()).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');

  const displayDuration = trackDurationSec > 0 ? trackDurationSec : activeTrack.duration;
  const progressPct =
    displayDuration > 0
      ? Math.min(100, Math.round((trackSec / displayDuration) * 100))
      : 0;

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <View style={styles.compactLeft}>
          <CozyCat size={58} />
          <View>
            <Text style={styles.compactDate}>
              {month} {dayNum} {weekday}
            </Text>
            <Text style={styles.compactClock}>
              {hours}:{mins}
            </Text>
          </View>
        </View>
        <View style={styles.compactPlayer}>
          <Text style={styles.compactTrack} numberOfLines={1}>
            {activeTrack.title}
          </Text>
          <View style={styles.compactBtns}>
            <Pressable
              onPress={handleAddSong}
              accessibilityLabel="Add custom song"
            >
              <Plus size={16} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={() => {
                setTrackIndex((i) => (i - 1 + playlist.length) % playlist.length);
                setTrackSec(0);
              }}
            >
              <SkipBack size={16} color="#FFFFFF" />
            </Pressable>
            <Pressable onPress={togglePlay} style={styles.playCircleSmall}>
              {isPlaying && soundEnabled ? (
                <Pause size={14} color="#788E88" fill="#788E88" />
              ) : (
                <Play size={14} color="#788E88" fill="#788E88" />
              )}
            </Pressable>
            <Pressable
              onPress={() => {
                setTrackIndex((i) => (i + 1) % playlist.length);
                setTrackSec(0);
              }}
            >
              <SkipForward size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.panel}>
      {/* Date & Clock */}
      <View style={styles.clockBlock}>
        <Text style={styles.dateText}>
          {month} {dayNum} {weekday}
        </Text>
        <Text style={styles.timeText}>
          {hours}:{mins}
        </Text>
      </View>

      {/* Cozy Cat Illustration */}
      <View style={styles.catWrap}>
        <CozyCat size={215} />
      </View>

      {/* Cozy Corner Music Player */}
      <View style={styles.playerBlock}>
        <View style={styles.trackHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.trackTitle} numberOfLines={1}>
              {activeTrack.title}
            </Text>
            <Text style={styles.trackTime}>
              {formatDuration(trackSec)} / {formatDuration(displayDuration)}
            </Text>
          </View>
          <Pressable
            onPress={handleAddSong}
            style={({ pressed }) => [
              styles.addSongBtn,
              { opacity: pressed ? 0.75 : 1 },
            ]}
            accessibilityLabel="Add custom song"
          >
            <Plus size={15} color="#FFFFFF" />
            <Text style={styles.addSongText}>Add</Text>
          </Pressable>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setRepeat((r) => !r)}
            style={{ opacity: repeat ? 1 : 0.45 }}
          >
            <Repeat size={20} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => {
              setTrackIndex((i) => (i - 1 + playlist.length) % playlist.length);
              setTrackSec(0);
            }}
          >
            <SkipBack size={22} color="#FFFFFF" fill="#FFFFFF" />
          </Pressable>
          <Pressable onPress={togglePlay} style={styles.playCircle}>
            {isPlaying && soundEnabled ? (
              <Pause size={20} color="#7D9189" fill="#7D9189" />
            ) : (
              <Play size={20} color="#7D9189" fill="#7D9189" />
            )}
          </Pressable>
          <Pressable
            onPress={() => {
              setTrackIndex((i) => (i + 1) % playlist.length);
              setTrackSec(0);
            }}
          >
            <SkipForward size={22} color="#FFFFFF" fill="#FFFFFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: 265,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 10,
  },
  clockBlock: {
    alignItems: 'center',
  },
  dateText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.14)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 54,
    fontWeight: '900',
    letterSpacing: 1,
    lineHeight: 60,
    textShadowColor: 'rgba(0,0,0,0.14)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  catWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -6,
  },
  playerBlock: {
    width: '100%',
    paddingHorizontal: 14,
    gap: 5,
  },
  trackHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  trackTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  trackTime: {
    color: '#F3F7F5',
    fontSize: 11,
    fontWeight: '700',
  },
  addSongBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.24)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  addSongText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.45)',
    overflow: 'hidden',
    marginVertical: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 4,
  },
  playCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 16,
  },
  compactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  compactDate: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  compactClock: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  compactPlayer: {
    alignItems: 'flex-end',
    gap: 4,
    maxWidth: 170,
  },
  compactTrack: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  compactBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  playCircleSmall: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
