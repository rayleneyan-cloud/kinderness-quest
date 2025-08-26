import Navbar from "@/components/navbar";
import HeroSection from "@/components/hero-section";
import StatsSection from "@/components/stats-section";
import LeaderboardSection from "@/components/leaderboard-section";
import PostCreationPreview from "@/components/post-creation-preview";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-soft-cream font-primary">
      <Navbar />
      <HeroSection />
      <StatsSection />
      <LeaderboardSection />
      <PostCreationPreview />
      <Footer />
    </div>
  );
}
