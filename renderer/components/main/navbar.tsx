import {
  IconDeviceDesktop,
  IconFocusCentered,
  IconInbox,
  IconList,
  IconMoon,
  IconSearch,
  IconSun,
  IconVinyl,
  IconUser,
  IconArrowLeft,
  IconPalette,
  IconCheck,
} from "@tabler/icons-react";
import { useThemePreset, PRESETS } from "@/context/themePresetContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { usePlayer } from "@/context/playerContext";
import Spinner from "@/components/ui/spinner";
import { useTheme } from "next-themes";

type Settings = {
  name: string;
  profilePicture: string;
};

type NavLink = {
  href: string;
  icon: React.ReactNode;
  label: string;
};

const Navbar = () => {
  const router = useRouter();
  const { activePreset, setPreset } = useThemePreset();
  const [open, setOpen] = useState(false);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const { setQueueAndPlay } = usePlayer();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isBackButtonVisible, setIsBackButtonVisible] = useState(false);

  const handlePresetCycle = () => {
    const currentIndex = PRESETS.findIndex((p) => p.id === activePreset);
    const nextIndex = (currentIndex + 1) % PRESETS.length;
    setPreset(PRESETS[nextIndex].id);
  };

  useEffect(() => {
    setMounted(true);
    const checkBackButton = () => {
      const path = router.pathname;
      const isDetailPage = path.includes('/artists/[') || path.includes('/albums/[') || path.includes('/playlists/[');
      const shouldShow = isDetailPage && window.history.length > 1;
      
      if (shouldShow !== canGoBack) {
        setCanGoBack(shouldShow);
        if (shouldShow) {
          setTimeout(() => setIsBackButtonVisible(true), 50);
        } else {
          setIsBackButtonVisible(false);
        }
      }
    };
    checkBackButton();
    router.events.on('routeChangeComplete', checkBackButton);
    return () => {
      router.events.off('routeChangeComplete', checkBackButton);
    };
  }, [router, canGoBack]);

  const navLinks: NavLink[] = [
    {
      href: "/home",
      icon: <IconInbox stroke={2} className="w-5" />,
      label: "Home",
    },
    {
      href: "/playlists",
      icon: <IconVinyl stroke={2} size={20} />,
      label: "Playlists",
    },
    {
      href: "/songs",
      icon: <IconList stroke={2} size={20} />,
      label: "Songs",
    },
    {
      href: "/albums",
      icon: <IconFocusCentered stroke={2} size={20} />,
      label: "Albums",
    },
    {
      href: "/artists",
      icon: <IconUser stroke={2} size={20} />,
      label: "Artists",
    },
  ];

  const handleThemeToggle = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  const renderIcon = () => {
    if (!mounted) {
      return <IconDeviceDesktop stroke={2} className="w-5" />;
    }
    if (theme === "light") {
      return <IconSun stroke={2} className="w-5" />;
    } else if (theme === "dark") {
      return <IconMoon stroke={2} className="w-5" />;
    } else {
      return <IconDeviceDesktop stroke={2} className="w-5" />;
    }
  };

  const isActive = (href: string): boolean => {
    if (href === "/home" && router.pathname === "/") {
      return true;
    }

    return (
      router.pathname === href ||
      (href !== "/home" && router.pathname.startsWith(href))
    );
  };

  const handleNavigation = useCallback(
    (href: string, e: React.MouseEvent) => {
      if (isActive(href)) {
        e.preventDefault();

        if (router.pathname === href) {
          const viewport = document.querySelector('[data-radix-scroll-area-viewport]');
          if (viewport) {
            (viewport as HTMLElement).scrollTop = 0;
          }
          
          if (href === "/albums") {
            window.ipc.send("resetAlbumsPageState", null);
          } else if (href === "/songs") {
            window.ipc.send("resetSongsPageState", null);
          } else if (href === "/playlists") {
            window.ipc.send("resetPlaylistsPageState", null);
          } else if (href === "/home") {
            window.ipc.send("resetHomePageState", null);
          } else if (href === "/artists") {
            window.ipc.send("resetArtistsPageState", null);
          }
        } else {
          // If navigating to a different page, just push the route
          router.push(href);
        }
      }
    },
    [router],
  );

  useEffect(() => {
    const down = (e) => {
      if (e.key === "f" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  useEffect(() => {
    setLoading(true);

    if (!search) {
      setSearchResults([]);
      setLoading(false);
      return;
    }

    const delayDebounceFn = setTimeout(() => {
      window.ipc.invoke("search", search).then((response) => {
        const albums = response.searchAlbums;
        const playlists = response.searchPlaylists;
        const songs = response.searchSongs;
        const artists = response.searchArtists || [];

        setSearchResults([
          ...artists.map((artist: any) => ({ ...artist, type: "Artist" })),
          ...playlists.map((playlist: any) => ({
            ...playlist,
            type: "Playlist",
          })),
          ...albums.map((album: any) => ({ ...album, type: "Album" })),
          ...songs.map((song: any) => ({ ...song, type: "Song" })),
        ]);

        setLoading(false);
      });
    }, 1000);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const openSearch = () => setOpen(true);

  const handleItemClick = (item: any) => {
    if (item.type === "Album") {
      router.push(`/albums/${item.id}`);
    } else if (item.type === "Song") {
      setQueueAndPlay([item], 0);
    } else if (item.type === "Playlist") {
      router.push(`/playlists/${item.id}`);
    } else if (item.type === "Artist") {
      router.push(`/artists/${encodeURIComponent(item.name)}`);
    }
    setOpen(false);
  };

  useEffect(() => {
    window.ipc.invoke("getSettings").then((response) => {
      setSettings(response);
    });

    window.ipc.on("confirmSettingsUpdate", () => {
      window.ipc.invoke("getSettings").then((response) => {
        setSettings(response);
      });
    });
  }, []);

  return (
    <>
      <div className="flex h-full flex-col items-center justify-center gap-6">
        <TooltipProvider>
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Link href="/settings" className="group relative h-9 w-9 overflow-hidden rounded-xl border border-white/25 shadow-xl transition-all duration-300 hover:scale-110 active:scale-95">
                <Image
                  src={settings?.profilePicture ? `wora://${settings.profilePicture}` : "/logo.png"}
                  alt="MusiCurse User"
                  fill
                  className="object-cover"
                  priority
                />
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={25}>
              <p>{settings && settings.name ? settings.name : "MusiCurse User"}</p>
            </TooltipContent>
          </Tooltip>
          <div className="wora-border flex w-18 flex-col items-center gap-10 rounded-2xl p-8 transition-all duration-300 ease-in-out">
            <div
              className={`transition-all duration-300 ease-in-out ${
                canGoBack ? 'max-h-12 opacity-100' : 'max-h-0 opacity-0 -mt-10 overflow-hidden'
              }`}
            >
              {(canGoBack || isBackButtonVisible) && (
                <Tooltip delayDuration={0}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      onClick={() => router.back()}
                      className={`transition-all duration-300 ${
                        isBackButtonVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                      }`}
                    >
                      <IconArrowLeft stroke={2} className="w-5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right" sideOffset={50}>
                    <p>Back</p>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            
            {navLinks.map((link) => (
              <Tooltip key={link.href} delayDuration={0}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    className={isActive(link.href) && "opacity-100"}
                  >
                    <Link
                      href={link.href}
                      onClick={(e) => handleNavigation(link.href, e)}
                      className="flex h-full w-full items-center justify-center"
                    >
                      {link.icon}
                    </Link>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={50}>
                  <p>{link.label}</p>
                </TooltipContent>
              </Tooltip>
            ))}

            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={openSearch}>
                  <IconSearch stroke={2} className="w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={50}>
                <p>Search</p>
              </TooltipContent>
            </Tooltip>
          </div>
          {/* 10 Appearance Themes Dropdown Menu */}
          <div className="relative">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={() => setShowThemeDropdown(!showThemeDropdown)}
                  className="relative text-cyan-400 hover:text-cyan-300 p-2 rounded-xl flex items-center justify-center cursor-pointer"
                >
                  <IconPalette stroke={2} className="w-5 h-5" />
                  <span
                    className="absolute bottom-1 right-1 h-2 w-2 rounded-full border border-black dark:border-white"
                    style={{
                      backgroundColor:
                        PRESETS.find((p) => p.id === activePreset)
                          ?.primaryColor || "#00f0ff",
                    }}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={25}>
                <p>10 Appearance Themes</p>
              </TooltipContent>
            </Tooltip>

            {showThemeDropdown && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowThemeDropdown(false)}
                />
                <div className="absolute left-16 bottom-0 z-50 w-64 rounded-2xl bg-black/90 border border-white/15 p-2 shadow-2xl backdrop-blur-2xl text-white animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                      <IconPalette size={14} /> 10 Appearance Themes
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Select Theme
                    </span>
                  </div>

                  <div className="py-1 max-h-80 overflow-y-auto space-y-1">
                    {PRESETS.map((preset) => {
                      const isActive = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => {
                            setPreset(preset.id);
                            setShowThemeDropdown(false);
                          }}
                          className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                            isActive
                              ? "bg-gradient-to-r from-cyan-500/20 to-pink-500/10 text-white font-semibold border border-cyan-500/30"
                              : "hover:bg-white/10 text-white/80 hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 overflow-hidden">
                            <div className="flex gap-0.5">
                              {preset.previewColors.map((c, i) => (
                                <span
                                  key={i}
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                            <span className="truncate">{preset.name}</span>
                          </div>
                          {isActive && (
                            <IconCheck size={14} className="text-cyan-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </TooltipProvider>
      </div>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput
            placeholder="Search for a song, album or playlist..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {loading && (
              <div className="flex h-[325px] w-full items-center justify-center">
                <Spinner className="h-6 w-6" />
              </div>
            )}
            {search && !loading ? (
              <CommandGroup heading="Search Results" className="pb-2">
                {searchResults.map((item) => (
                  <CommandItem
                    key={`${item.type}-${item.id || item.name}`}
                    value={`${item.name}-${item.type}-${item.id || ""}`}
                    onSelect={() => handleItemClick(item)}
                    className="text-black dark:text-white"
                  >
                    <div className="flex h-full w-full items-center gap-2.5 mask-r-from-70%">
                      {(item.type === "Playlist" || item.type === "Album") && (
                        <div className="relative h-12 w-12 overflow-hidden rounded-lg shadow-xl transition duration-300">
                          <Image
                            className="object-cover"
                            src={`wora://${item.cover}`}
                            alt={item.name}
                            fill
                          />
                        </div>
                      )}
                      {item.type === "Artist" && (
                        <div className="dark:bg.white/10 flex h-12 w-12 items-center justify-center rounded-lg bg-black/10">
                          <IconUser stroke={1.5} size={24} />
                        </div>
                      )}
                      <div>
                        <p className="w-full overflow-hidden text-xs text-nowrap">
                          {item.name}
                          <span className="ml-1 opacity-50">({item.type})</span>
                        </p>
                        <p className="w-full text-xs opacity-50">
                          {item.type === "Playlist"
                            ? item.description
                            : item.type === "Artist"
                              ? "Artist"
                              : item.artist}
                        </p>
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : (
              <div className="flex h-[325px] w-full items-center justify-center text-xs">
                <div className="dark:bg.white/10 ml-2 rounded-lg bg-black/5 px-1.5 py-1 shadow-xs">
                  ⌘ / Ctrl + F
                </div>
              </div>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
};

export default Navbar;
