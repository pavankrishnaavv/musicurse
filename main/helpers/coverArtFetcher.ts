import axios from "axios";
import fs from "fs";
import path from "path";
import { app } from "electron";

// Dynamically require album-art
let albumArtLib: any = null;
try {
  albumArtLib = require("album-art");
} catch (e) {
  // Safe fallback if module loading fails
}

const USER_AGENT = "MusiCurse/1.0.0 ( https://github.com/playwora/wora )";

const getCoversDir = () => {
  const uploadsDir = path.join(app.getPath("userData"), "utilities/uploads/covers");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  return uploadsDir;
};

/**
 * 1. MusicBrainz API + Cover Art Archive Fetcher
 */
export const fetchMusicBrainzCover = async (
  albumName: string,
  artistName: string
): Promise<string | null> => {
  try {
    const cleanAlbum = albumName.replace(/\s*\(.*?\)/g, "").trim();
    const cleanArtist = artistName ? artistName.split(/[,&/]/)[0].trim() : "";

    const queryUrl = `https://musicbrainz.org/ws/2/release/?query=release:${encodeURIComponent(
      cleanAlbum
    )}%20AND%20artist:${encodeURIComponent(cleanArtist)}&fmt=json`;

    const res = await axios.get(queryUrl, {
      headers: { "User-Agent": USER_AGENT },
      timeout: 6000,
    });

    const mbid = res.data?.releases?.[0]?.id;
    if (mbid) {
      // Try Cover Art Archive front 1000px image
      const coverUrl = `https://coverartarchive.org/release/${mbid}/front-1000`;
      const downloaded = await downloadCoverImage(
        coverUrl,
        `mb_${encodeURIComponent(cleanAlbum)}`
      );
      if (downloaded) return downloaded;
    }
  } catch (e) {
    // Silent catch for MusicBrainz lookup
  }
  return null;
};

/**
 * 2. album-art npm Library Fetcher (Lacy Morrow)
 */
export const fetchLacyMorrowAlbumArt = async (
  albumName: string,
  artistName: string
): Promise<string | null> => {
  if (!albumArtLib) return null;
  try {
    const cleanAlbum = albumName.replace(/\s*\(.*?\)/g, "").trim();
    const cleanArtist = artistName ? artistName.split(/[,&/]/)[0].trim() : "";

    const artUrl = await albumArtLib(cleanArtist, {
      album: cleanAlbum,
      size: "large",
    });

    if (artUrl && typeof artUrl === "string" && artUrl.startsWith("http")) {
      return await downloadCoverImage(
        artUrl,
        `art_${encodeURIComponent(cleanAlbum)}`
      );
    }
  } catch (e) {
    // Silent catch
  }
  return null;
};

/**
 * Master Online Album Cover Fetcher: MusicBrainz -> album-art -> Deezer -> iTunes
 */
export const fetchOnlineAlbumCover = async (
  albumName: string,
  artistName: string
): Promise<string | null> => {
  if (!albumName || albumName === "Unknown Album") return null;

  const cleanAlbum = albumName.replace(/\s*\(.*?\)/g, "").trim();
  const cleanArtist = artistName ? artistName.split(/[,&/]/)[0].trim() : "";
  const query = `${cleanAlbum} ${cleanArtist}`.trim();

  // Step 1: Lacy Morrow album-art package
  const albumArtResult = await fetchLacyMorrowAlbumArt(cleanAlbum, cleanArtist);
  if (albumArtResult) return albumArtResult;

  // Step 2: MusicBrainz API + Cover Art Archive
  const mbResult = await fetchMusicBrainzCover(cleanAlbum, cleanArtist);
  if (mbResult) return mbResult;

  // Step 3: Deezer API (1000x1000 cover_xl)
  try {
    const deezerRes = await axios.get("https://api.deezer.com/search/album", {
      params: { q: query, limit: 1 },
      timeout: 5000,
    });
    if (deezerRes.data?.data?.[0]?.cover_xl) {
      return await downloadCoverImage(
        deezerRes.data.data[0].cover_xl,
        `dz_${encodeURIComponent(query)}`
      );
    }
  } catch (e) {
    // Deezer fallback
  }

  // Step 4: iTunes API (1000x1000 upgrade)
  try {
    const itunesRes = await axios.get("https://itunes.apple.com/search", {
      params: { term: query, entity: "album", limit: 1 },
      timeout: 5000,
    });
    if (itunesRes.data?.results?.[0]?.artworkUrl100) {
      const coverUrl = itunesRes.data.results[0].artworkUrl100.replace("100x100bb", "1000x1000bb");
      return await downloadCoverImage(
        coverUrl,
        `it_${encodeURIComponent(query)}`
      );
    }
  } catch (e) {
    // iTunes fallback
  }

  return null;
};

/**
 * Master Artist Photo Fetcher: album-art -> MusicBrainz -> Deezer
 */
export const fetchArtistPhoto = async (artistName: string): Promise<string | null> => {
  if (!artistName || artistName === "Unknown Artist") return null;

  const cleanArtist = artistName.split(/[,&/]/)[0].trim();

  // Step 1: Lacy Morrow album-art package for Artist
  if (albumArtLib) {
    try {
      const artUrl = await albumArtLib(cleanArtist, { size: "large" });
      if (artUrl && typeof artUrl === "string" && artUrl.startsWith("http")) {
        const downloaded = await downloadCoverImage(artUrl, `artist_${encodeURIComponent(cleanArtist)}`);
        if (downloaded) return downloaded;
      }
    } catch (e) {
      // Fallback
    }
  }

  // Step 2: Deezer API Artist Photo (1000x1000 picture_xl)
  try {
    const deezerRes = await axios.get("https://api.deezer.com/search/artist", {
      params: { q: cleanArtist, limit: 1 },
      timeout: 5000,
    });
    if (deezerRes.data?.data?.[0]?.picture_xl) {
      return await downloadCoverImage(
        deezerRes.data.data[0].picture_xl,
        `artist_${encodeURIComponent(cleanArtist)}`
      );
    }
  } catch (e) {
    // Fallback
  }

  return null;
};

const downloadCoverImage = async (url: string, prefix: string): Promise<string | null> => {
  try {
    const coversDir = getCoversDir();
    const fileName = `${prefix}_${Date.now()}.jpg`;
    const filePath = path.join(coversDir, fileName);

    const response = await axios.get(url, {
      responseType: "arraybuffer",
      headers: { "User-Agent": USER_AGENT },
      timeout: 8000,
    });

    fs.writeFileSync(filePath, Buffer.from(response.data));
    return filePath;
  } catch (err) {
    return null;
  }
};
