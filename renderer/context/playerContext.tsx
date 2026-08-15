import { shuffleArray } from "@/lib/helpers";
import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useCallback,
} from "react";

export interface Song {
  id: number;
  name: string;
  artist: string;
  duration: number;
  filePath: string;
  album: {
    id: number;
    name: string;
    artist: string;
    cover: string;
  };
}

interface PlayerState {
  song: Song | null;
  queue: Song[];
  originalQueue: Song[];
  history: Song[];
  currentIndex: number;
  repeat: boolean;
  shuffle: boolean;
  isPlaying: boolean;
}

interface PlayerContextType extends PlayerState {
  setSong: (song: Song) => void;
  setQueueAndPlay: (
    songs: Song[],
    startIndex?: number,
    shuffle?: boolean,
  ) => void;
  nextSong: () => void;
  previousSong: () => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  playNext: (song: Song) => void;
  addToQueue: (song: Song) => void;
  jumpToSong: (songIndex: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
}

const initialPlayerState: PlayerState = {
  song: null,
  queue: [],
  originalQueue: [],
  history: [],
  currentIndex: 0,
  repeat: false,
  shuffle: false,
  isPlaying: false,
};

const getStorageItem = (key: string): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem(key);
  }
  return null;
};

const setStorageItem = (key: string, value: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, value);
  }
};

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

const songCache = new Map<number, Song>();

function findSongIndexById(songs: Song[], id: number): number {
  for (let i = 0; i < songs.length; i++) {
    if (songs[i].id === id) return i;
  }
  return -1;
}

export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [playerState, setPlayerState] = useState<PlayerState>(() => {
    const savedRepeat = getStorageItem("repeat");
    const savedShuffle = getStorageItem("shuffle");
    const savedSong = getStorageItem("musicurse_last_song");
    const savedQueue = getStorageItem("musicurse_last_queue");
    const savedIndex = getStorageItem("musicurse_last_index");

    let restoredSong: Song | null = null;
    let restoredQueue: Song[] = [];
    let restoredIndex = 0;

    try {
      if (savedSong) restoredSong = JSON.parse(savedSong);
      if (savedQueue) restoredQueue = JSON.parse(savedQueue);
      if (savedIndex) restoredIndex = parseInt(savedIndex, 10) || 0;
    } catch (e) {
      // Fallback
    }

    return {
      ...initialPlayerState,
      repeat: savedRepeat ? JSON.parse(savedRepeat) : false,
      shuffle: savedShuffle ? JSON.parse(savedShuffle) : false,
      song: restoredSong,
      queue: restoredQueue,
      originalQueue: restoredQueue,
      currentIndex: restoredIndex,
      isPlaying: false,
    };
  });

  // Save preferences and last playing song state when changed
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savePreferences = () => {
      setStorageItem("repeat", JSON.stringify(playerState.repeat));
      setStorageItem("shuffle", JSON.stringify(playerState.shuffle));
      if (playerState.song) {
        setStorageItem("musicurse_last_song", JSON.stringify(playerState.song));
        setStorageItem("musicurse_last_queue", JSON.stringify(playerState.queue));
        setStorageItem("musicurse_last_index", playerState.currentIndex.toString());
      }
    };

    const timeoutId = setTimeout(savePreferences, 300);
    return () => clearTimeout(timeoutId);
  }, [playerState.repeat, playerState.shuffle, playerState.song, playerState.queue, playerState.currentIndex]);

  useEffect(() => {
    return () => {
      songCache.clear();
    };
  }, []);

  const setQueueAndPlay = useCallback(
    (songs: Song[], startIndex: number = 0, shuffle: boolean = false) => {
      songs.forEach((song) => {
        songCache.set(song.id, song);
      });

      const processedSongs = songs.map((song) => {
        const album = song.album || {
          id: null,
          name: "Unknown Album",
          artist: "Unknown Artist",
          cover: null,
        };

        return {
          ...song,
          album: {
            ...album,
            cover: album.cover || null,
          },
        };
      });

      let shuffledQueue = [...processedSongs];
      if (shuffle) {
        shuffledQueue = shuffleArray([...processedSongs]);
      }

      setPlayerState((prev) => ({
        ...prev,
        queue: shuffledQueue,
        originalQueue: processedSongs,
        currentIndex: startIndex,
        song: shuffledQueue[startIndex],
        shuffle,
        isPlaying: true,
      }));
    },
    [],
  );

  const nextSong = useCallback(() => {
    setPlayerState((prevState) => {
      const { currentIndex, queue, repeat, history } = prevState;

      if (repeat) {
        return { ...prevState };
      } else {
        const nextIndex = currentIndex + 1;
        if (nextIndex < queue.length) {
          return {
            ...prevState,
            currentIndex: nextIndex,
            song: queue[nextIndex],
            history: [...history, queue[currentIndex]],
            isPlaying: true,
          };
        } else {
          return { ...prevState, isPlaying: false };
        }
      }
    });
  }, []);

  const previousSong = useCallback(() => {
    setPlayerState((prevState) => {
      const { currentIndex, queue, history } = prevState;

      if (history.length > 0) {
        const lastSong = history[history.length - 1];
        const newHistory = history.slice(0, -1);
        const lastIndex = findSongIndexById(queue, lastSong.id);

        return {
          ...prevState,
          currentIndex: lastIndex !== -1 ? lastIndex : Math.max(0, currentIndex - 1),
          song: lastSong,
          history: newHistory,
          isPlaying: true,
        };
      } else if (currentIndex > 0) {
        const prevIndex = currentIndex - 1;
        return {
          ...prevState,
          currentIndex: prevIndex,
          song: queue[prevIndex],
          isPlaying: true,
        };
      }
      return prevState;
    });
  }, []);

  const toggleRepeat = useCallback(() => {
    setPlayerState((prev) => ({
      ...prev,
      repeat: !prev.repeat,
    }));
  }, []);

  const toggleShuffle = useCallback(() => {
    setPlayerState((prev) => {
      const newShuffle = !prev.shuffle;

      if (newShuffle) {
        const currentSong = prev.song;
        const remainingSongs = prev.originalQueue.filter(
          (s) => s.id !== currentSong?.id,
        );
        const shuffledQueue = currentSong
          ? [currentSong, ...shuffleArray(remainingSongs)]
          : shuffleArray([...prev.originalQueue]);

        return {
          ...prev,
          shuffle: true,
          queue: shuffledQueue,
          currentIndex: 0,
        };
      } else {
        const currentSong = prev.song;
        const originalIndex = currentSong
          ? findSongIndexById(prev.originalQueue, currentSong.id)
          : 0;

        return {
          ...prev,
          shuffle: false,
          queue: prev.originalQueue,
          currentIndex: originalIndex !== -1 ? originalIndex : 0,
        };
      }
    });
  }, []);

  const setSong = useCallback((song: Song) => {
    const processedSong = {
      ...song,
      album: {
        ...(song.album || {
          id: null,
          name: "Unknown Album",
          artist: "Unknown Artist",
          cover: null,
        }),
        cover: song.album?.cover || null,
      },
    };

    songCache.set(song.id, processedSong);

    setPlayerState((prev) => ({
      ...prev,
      song: processedSong,
      isPlaying: true,
    }));
  }, []);

  const playNext = useCallback((song: Song) => {
    const processedSong = {
      ...song,
      album: {
        ...(song.album || {
          id: null,
          name: "Unknown Album",
          artist: "Unknown Artist",
          cover: null,
        }),
        cover: song.album?.cover || null,
      },
    };

    setPlayerState((prev) => {
      const newQueue = [...prev.queue];
      newQueue.splice(prev.currentIndex + 1, 0, processedSong);

      return {
        ...prev,
        queue: newQueue,
      };
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    const processedSong = {
      ...song,
      album: {
        ...(song.album || {
          id: null,
          name: "Unknown Album",
          artist: "Unknown Artist",
          cover: null,
        }),
        cover: song.album?.cover || null,
      },
    };

    setPlayerState((prev) => ({
      ...prev,
      queue: [...prev.queue, processedSong],
    }));
  }, []);

  const jumpToSong = useCallback((songIndex: number) => {
    setPlayerState((prev) => {
      if (songIndex >= 0 && songIndex < prev.queue.length) {
        return {
          ...prev,
          currentIndex: songIndex,
          song: prev.queue[songIndex],
          isPlaying: true,
        };
      }
      return prev;
    });
  }, []);

  const setIsPlaying = useCallback((isPlaying: boolean) => {
    setPlayerState((prev) => ({
      ...prev,
      isPlaying,
    }));
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        ...playerState,
        setSong,
        setQueueAndPlay,
        nextSong,
        previousSong,
        toggleRepeat,
        toggleShuffle,
        playNext,
        addToQueue,
        jumpToSong,
        setIsPlaying,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return context;
};
