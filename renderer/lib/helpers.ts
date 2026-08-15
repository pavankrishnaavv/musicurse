import { Song } from "@/context/playerContext";
import axios from "axios";
import { IAudioMetadata } from "music-metadata";
import { useState, useEffect } from "react";

interface MetadataResponse {
  metadata: IAudioMetadata;
  favourite: boolean;
}

export interface LyricLine {
  time: number;
  text: string;
}

export type LyricsProviderId = "lrclib" | "ovh";

export interface LyricsProviderOption {
  id: LyricsProviderId;
  name: string;
  badge: string;
}

export const LYRICS_PROVIDERS: LyricsProviderOption[] = [
  { id: "lrclib", name: "LRCLIB Open Database", badge: "Synced LRC" },
  { id: "ovh", name: "Lyrics.ovh Free API", badge: "Plain Lyrics" },
];

export const convertTime = (seconds: number) => {
  if (!seconds) return "--:--";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours}:${minutes < 10 ? "0" : ""}${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  }

  return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
};

export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const isSyncedLyrics = (lyrics: string | null | undefined): boolean => {
  if (!lyrics) return false;
  return /\[\d{2}:\d{2}(?:\.\d{2,3})?\]/.test(lyrics);
};

export const updateDiscordState = (
  songName?: string,
  artistName?: string,
  isPlaying?: boolean,
  duration?: number,
  seekPosition?: number
) => {
  if (typeof window !== "undefined" && window.ipc) {
    window.ipc.send("updateDiscordRPC", {
      songName,
      artistName,
      isPlaying,
      duration,
      seekPosition,
    });
  }
};

export const useAudioMetadata = (filePath: string) => {
  const [metadata, setMetadata] = useState<IAudioMetadata | null>(null);
  const [isFavourite, setIsFavourite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!filePath) {
      setLoading(false);
      return;
    }

    setLoading(true);
    window.ipc
      .invoke("getSongMetadata", filePath)
      .then((data: MetadataResponse) => {
        setMetadata(data.metadata);
        setIsFavourite(data.favourite);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching metadata:", error);
        setLoading(false);
      });
  }, [filePath]);

  return { metadata, isFavourite, favourite: isFavourite, lyrics: null, loading, setIsFavourite };
};

export const cleanTrackName = (name: string) => {
  if (!name) return "";
  return name
    .replace(/\s*[\(\[\{].*?(remaster|deluxe|version|live|feat|ft\.|edition|bonus|official).*?[\)\]\}]/gi, "")
    .replace(/\s*-\s*(remaster|deluxe|live|feat|ft\.).*/gi, "")
    .trim();
};

export const cleanArtistName = (artist: string) => {
  if (!artist) return "";
  return artist.split(/[,&/]/)[0].replace(/\s*feat\..*/gi, "").trim();
};

const fetchLrclibLyrics = async (cleanTrack: string, cleanArtist: string, albumName?: string, duration?: number) => {
  try {
    const getRes = await axios.get("https://lrclib.net/api/get", {
      params: {
        track_name: cleanTrack,
        artist_name: cleanArtist,
        album_name: albumName ? cleanTrackName(albumName) : undefined,
        duration: duration ? Math.round(duration) : undefined,
      },
    });
    if (getRes.data) {
      if (getRes.data.syncedLyrics) return getRes.data.syncedLyrics;
      if (getRes.data.plainLyrics) return getRes.data.plainLyrics;
    }
  } catch (err) {
    // Search fallback
  }

  try {
    const response = await axios.get("https://lrclib.net/api/search", {
      params: { q: `${cleanTrack} ${cleanArtist}` },
    });
    const songs = response.data;
    if (Array.isArray(songs) && songs.length > 0) {
      return songs[0].syncedLyrics || songs[0].plainLyrics || null;
    }
  } catch (e) {
    return null;
  }
  return null;
};

const fetchOvhLyrics = async (cleanTrack: string, cleanArtist: string) => {
  try {
    const res = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTrack)}`);
    if (res.data && res.data.lyrics) {
      return res.data.lyrics;
    }
  } catch (e) {
    return null;
  }
  return null;
};

export const fetchLyrics = async (
  query: string,
  duration: number,
  artistName?: string,
  trackName?: string,
  albumName?: string,
  providerId: LyricsProviderId = "lrclib"
) => {
  const cleanTrack = trackName ? cleanTrackName(trackName) : query;
  const cleanArtist = artistName ? cleanArtistName(artistName) : "";

  if (providerId === "ovh") {
    return await fetchOvhLyrics(cleanTrack, cleanArtist);
  }

  // Default: LRCLIB Open Database
  return await fetchLrclibLyrics(cleanTrack, cleanArtist, albumName, duration);
};

export const parseLyrics = (lyrics: string, songDuration: number): LyricLine[] => {
  if (!lyrics) return [];

  const lines = lyrics.split("\n");
  const timeRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/;
  const parsedLyrics: LyricLine[] = [];

  for (const line of lines) {
    const match = timeRegex.exec(line);

    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const milliseconds = match[3] ? parseInt(match[3].padEnd(3, "0"), 10) : 0;
      const time = minutes * 60 + seconds + milliseconds / 1000;
      const text = line.replace(timeRegex, "").trim();

      if (text) {
        parsedLyrics.push({ time, text });
      }
    } else if (line.trim()) {
      parsedLyrics.push({ time: 0, text: line.trim() });
    }
  }

  parsedLyrics.sort((a, b) => a.time - b.time);

  if (parsedLyrics.length > 0 && parsedLyrics[0].time === 0 && parsedLyrics.length > 1) {
    const interval = songDuration / parsedLyrics.length;
    parsedLyrics.forEach((lyric, index) => {
      lyric.time = index * interval;
    });
  }

  return parsedLyrics;
};
