import Link from "next/link";
import { CartoonPlayIcon } from "@/components/cartoon-icons";
import { CornerBushes } from "@/components/corner-bushes";
import { Header } from "@/components/header";
import { LoadingScreen } from "@/components/loading-screen";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-b from-[#0e4990] via-[#2770b4] to-[#8ac0dc]">
      <Header />
      <main className="pointer-events-none relative z-30 flex flex-1 items-center justify-center px-5">
        <Link
          href="#xem-trailer"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "group pointer-events-auto h-12 gap-2.5 rounded-full border border-white/85 bg-black/15 px-7 text-lg font-bold tracking-[0.02em] text-white shadow-[0_4px_14px_rgba(0,0,0,0.28)] backdrop-blur-[2px] transition-all hover:scale-[1.03] hover:bg-white/25 hover:text-[#fde68a] active:scale-[0.98] sm:text-xl dark:hover:bg-white/25"
          )}
        >
          <CartoonPlayIcon className="size-5" />
          <span>Xem Trailer</span>
        </Link>
      </main>
      <LoadingScreen>
        <CornerBushes />
      </LoadingScreen>
    </div>
  );
}
