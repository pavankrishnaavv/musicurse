import axios from "axios";

export interface SpotifyLyricLine {
  startTimeMs: number;
  words: string;
  syllables?: { text: string; startMs: number; endMs: number }[];
}

export interface SpotifyLyricsResponse {
  error: boolean;
  syncType: "LINE_SYNCED" | "SYLLABLE_SYNCED" | "UNSYNCED";
  lines: SpotifyLyricLine[];
}

/**
 * Fetch Spotify Track ID by Track Name and Artist Name
 */
export const fetchSpotifyTrackId = async (
  trackName: string,
  artistName: string
): Promise<string | null> => {
  try {
    const query = `${trackName} ${artistName}`.trim();
    // Public Spotify oEmbed search resolver
    const searchUrl = `https://open.spotify.com/oembed?url=https://open.spotify.com/track/${encodeURIComponent(query)}`;
    
    // Fallback: iTunes / Deezer ISCR resolver to Spotify Track ID
    const deezerRes = await axios.get("https://api.deezer.com/search", {
      params: { q: query, limit: 1 },
    });

    if (deezerRes.data && deezerRes.data.data && deezerRes.data.data.length > 0) {
      const deezerTrack = deezerRes.data.data[0];
      if (deezerTrack.isrc) {
        // Query Spotify API by ISRC
        const spotRes = await axios.get(`https://spotify-lyric-api.herokuapp.com/search?isrc=${deezerTrack.isrc}`);
        if (spotRes.data && spotRes.data.id) {
          return spotRes.data.id;
        }
      }
    }
    return null;
  } catch (err) {
    return null;
  }
};

/**
 * Fetch Lyrics payload from Spotify Lyric API mirrors
 */
export const fetchSpotifyLyricsPayload = async (
  trackId: string
): Promise<SpotifyLyricsResponse | null> => {
  const mirrors = [
    `https://spotify-lyric-api.herokuapp.com/getLyrics?trackid=${trackId}`,
    `https://spotify-lyrics-api-pi.vercel.app/?trackid=${trackId}`,
    `https://spotify-lyrics-api.vercel.app/?trackid=${trackId}`,
  ];

  for (const mirror of mirrors) {
    try {
      const res = await axios.get(mirror, { timeout: 3500 });
      if (res.data && res.data.lines && Array.isArray(res.data.lines)) {
        return res.data;
      }
    } catch (e) {
      continue;
    }
  }

  return null;
};

/**
 * Convert Spotify Lyric API Payload to standard LRC format
 */
export const convertSpotifyPayloadToLrc = (payload: SpotifyLyricsResponse): string => {
  if (!payload || !payload.lines || payload.lines.length === 0) return "";

  const lrcLines: string[] = [];

  for (const line of payload.lines) {
    const ms = parseInt(String(line.startTimeMs), 10) || 0;
    const totalSec = ms / 1000;
    const min = Math.floor(totalSec / 60);
    const sec = (totalSec % 60).toFixed(2).padStart(5, "0");
    const timestamp = `[${min.toString().padStart(2, "0")}:${sec}]`;

    lrcLines.push(`${timestamp} ${line.words || ""}`);
  }

  return lrcLines.join("\n");
};
