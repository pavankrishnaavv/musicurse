import Actions from "@/components/ui/actions";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { IconArrowRight } from "@tabler/icons-react";
import { useRouter } from "next/router";
import Spinner from "@/components/ui/spinner";
import { useState } from "react";
import { toast } from "sonner";

export default function Setup() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSelectMusicFolder = () => {
    setLoading(true);

    window.ipc
      .invoke("scanLibrary", true)
      .then((response) => {
        if (response?.canceled) {
          setLoading(false);
          return;
        }

        router.push("/home");
      })
      .catch((error) => {
        console.error("Error setting up music folder:", error);
        toast("Failed to set up music folder. Please try again.");
        setLoading(false);
      });
  };

  return (
    <div className="wora-transition h-screen w-screen">
      <Actions />
      <div className="relative flex h-full w-full items-center overflow-hidden p-12 select-none">
        <div className="absolute -bottom-36 -left-32 h-96 w-96 rounded-full bg-cyan-500/20 blur-[150px]" />
        <div className="z-10 flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <div className="relative h-24 w-24 overflow-hidden rounded-3xl border border-white/20 shadow-2xl shadow-cyan-500/20">
              <Image
                src="/logo.png"
                fill
                alt="MusiCurse Logo"
                className="object-cover"
                priority
              />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">MusiCurse</h1>
              <p className="flex items-center text-sm font-semibold bg-gradient-to-r from-cyan-400 to-pink-500 bg-clip-text text-transparent pt-1">
                Next-Gen 3D Spatial Audiophile Player 🎧
              </p>
            </div>
          </div>
          <Button
            className="w-fit cursor-pointer"
            onClick={handleSelectMusicFolder}
            disabled={loading}
          >
            Select Music Folder
            {loading ? (
              <Spinner className="h-3.5 w-3.5" />
            ) : (
              <IconArrowRight stroke={2} className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
