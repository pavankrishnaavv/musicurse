import "@/styles/globals.css";
import Actions from "@/components/ui/actions";
import Navbar from "@/components/main/navbar";
import Player from "@/components/main/player";
import { PlayerProvider, usePlayer } from "@/context/playerContext";
import { ThemePresetProvider, useThemePreset } from "@/context/themePresetContext";
import { useRouter } from "next/router";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/themeProvider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useRef } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import { AmbientMeshBackground } from "@/components/main/AmbientMeshBackground";

const SPECIAL_LAYOUTS = ["/setup", "/mini"];

function AppInner({ Component, pageProps, scrollAreaRef }) {
  const { activePreset } = useThemePreset();
  const { song } = usePlayer();

  const coverUrl = song?.album?.cover
    ? song.album.cover.includes("://")
      ? song.album.cover
      : `wora://${song.album.cover}`
    : "/coverArt.png";

  return (
    <main className="mc-preset-root text-xs text-white antialiased select-none min-h-screen transition-all duration-500 overflow-hidden relative">
      {activePreset === "music-cover" && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <AmbientMeshBackground coverUrl={coverUrl} />
        </div>
      )}

      <div className="relative z-10 h-dvh w-dvw overflow-hidden">
        <Actions />
        <Toaster position="top-right" />

        <div className="flex gap-6 h-full w-full p-8 pt-12 overflow-hidden">
          <div className="sticky top-0 z-50 h-full pr-0 shrink-0">
            <Navbar />
          </div>

          <div className="h-full grow flex gap-6 min-w-0 overflow-hidden">
            <div className="wora-transition relative flex h-full grow flex-col min-w-0 transition-all duration-300 ease-in-out overflow-hidden">
              <ScrollArea
                ref={scrollAreaRef}
                className="h-full w-full mask-b-from-40%"
              >
                <ErrorBoundary>
                  <Component {...pageProps} />
                  <div className="h-[20vh] w-full" />
                </ErrorBoundary>
              </ScrollArea>

              <Player />
            </div>

            {/* Portal Target Slot for In-Flow Blended Side Lyrics Panel */}
            <div id="side-lyrics-slot" className="h-full flex-none transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ width: "0px", minWidth: "0px" }} />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const isSpecialLayout = SPECIAL_LAYOUTS.includes(router.pathname);

  useEffect(() => {
    if (!isSpecialLayout) {
      Promise.all([
        window.ipc
          .invoke("getSettings")
          .catch((err) => console.error("Error loading settings:", err)),
        window.ipc
          .invoke("getRandomLibraryItems")
          .catch((err) => console.error("Error loading library items:", err)),
      ]).catch((err) => console.error("Error in data preloading:", err));
    }
  }, [isSpecialLayout, router.pathname]);

  if (isSpecialLayout) {
    return (
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ThemePresetProvider>
          <main className="bg-white text-xs text-black antialiased select-none dark:bg-black dark:text-white">
            <Component {...pageProps} />
          </main>
        </ThemePresetProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      enableSystem
    >
      <ThemePresetProvider>
        <PlayerProvider>
          <AppInner Component={Component} pageProps={pageProps} scrollAreaRef={scrollAreaRef} />
        </PlayerProvider>
      </ThemePresetProvider>
    </ThemeProvider>
  );
}
