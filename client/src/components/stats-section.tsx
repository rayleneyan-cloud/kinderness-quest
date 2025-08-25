import { useQuery } from "@tanstack/react-query";
import { Users, CheckSquare, Star } from "lucide-react";

export default function StatsSection() {
  const { data: statsData } = useQuery({
    queryKey: ["/api/stats"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const stats = statsData?.stats || {
    activeOpportunities: 0,
    totalHeroes: 0,
    totalKindnessPoints: 0,
  };

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-friendly-dark mb-4">Quest Statistics</h2>
          <p className="text-xl text-gray-600">See the amazing impact our young heroes are making!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Active Quests */}
          <div className="bg-gradient-to-br from-quest-blue to-adventure-green rounded-3xl p-8 text-white text-center transform hover:scale-105 transition-all">
            <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckSquare className="text-3xl" />
            </div>
            <h3 className="text-4xl font-bold mb-2" data-testid="text-active-opportunities">
              {stats.activeOpportunities.toLocaleString()}
            </h3>
            <p className="text-lg">Active Community Service Opportunities</p>
          </div>

          {/* Heroes */}
          <div className="bg-gradient-to-br from-sunshine-orange to-warm-pink rounded-3xl p-8 text-white text-center transform hover:scale-105 transition-all">
            <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="text-3xl" />
            </div>
            <h3 className="text-4xl font-bold mb-2" data-testid="text-total-heroes">
              {stats.totalHeroes.toLocaleString()}
            </h3>
            <p className="text-lg">Young Heroes Making a Difference</p>
          </div>

          {/* Kindness Points */}
          <div className="bg-gradient-to-br from-quest-purple to-warm-pink rounded-3xl p-8 text-white text-center transform hover:scale-105 transition-all">
            <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="text-3xl" />
            </div>
            <h3 className="text-4xl font-bold mb-2" data-testid="text-total-points">
              {stats.totalKindnessPoints.toLocaleString()}
            </h3>
            <p className="text-lg">Kindness Points Earned Total</p>
          </div>
        </div>
      </div>
    </section>
  );
}
