import { CornerBushes } from "@/components/corner-bushes";
import { Header } from "@/components/header";
import { LoadingScreen } from "@/components/loading-screen";
import { PaperPlaneFlight } from "@/components/paper-plane-flight";
import { TrailerPlayer } from "@/components/trailer-player";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-linear-to-b from-[#0e4990] via-[#2770b4] to-[#8ac0dc]">
      <Header />
      <LoadingScreen>
        <PaperPlaneFlight />
        <CornerBushes eager />
        <TrailerPlayer />
      </LoadingScreen>
    </div>
  );
}
