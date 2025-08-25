import { useQuery } from "@tanstack/react-query";
import { Trophy, Medal, Crown, Recycle, BookOpen, Heart } from "lucide-react";

export default function LeaderboardSection() {
  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
    queryFn: async () => {
      const response = await fetch("/api/leaderboard?limit=6");
      return response.json();
    },
  });

  const leaderboard = leaderboardData?.leaderboard || [];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return "🥇";
      case 2:
        return "🥈";
      case 3:
        return "🥉";
      default:
        return rank.toString();
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-achievement-gold";
      case 2:
        return "bg-gray-300";
      case 3:
        return "bg-orange-400";
      default:
        return "bg-gray-200";
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-friendly-dark mb-4">
              <Trophy className="text-achievement-gold mr-3 inline" />
              Kindness Champions
            </h2>
            <p className="text-xl text-gray-600">Loading our top community heroes...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-friendly-dark mb-4">
            <Trophy className="text-achievement-gold mr-3 inline" />
            Kindness Champions
          </h2>
          <p className="text-xl text-gray-600">Celebrating our top community heroes this month!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Leaderboard */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-quest-blue to-quest-purple rounded-3xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-6 text-center">
                <Medal className="mr-2 inline" />
                Top Heroes
              </h3>
              
              {leaderboard.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-white/80">No heroes on the leaderboard yet!</p>
                  <p className="text-white/60 text-sm mt-2">
                    Create community service posts to earn your place here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {leaderboard.slice(0, 3).map((user: any, index: number) => (
                    <div
                      key={user.id}
                      className={`flex items-center space-x-4 ${
                        index === 0 ? "bg-white/20" : "bg-white/10"
                      } rounded-2xl p-4`}
                      data-testid={`leaderboard-rank-${index + 1}`}
                    >
                      <div className="flex-shrink-0">
                        <div className={`w-12 h-12 ${getRankColor(index + 1)} rounded-full flex items-center justify-center font-bold text-friendly-dark text-lg`}>
                          {getRankIcon(index + 1)}
                        </div>
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-lg" data-testid={`text-username-${index + 1}`}>
                          {user.username}
                        </h4>
                        <p className="text-white/80 text-sm">
                          Level {user.level} Kindness Champion
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-achievement-gold text-xl" data-testid={`text-points-${index + 1}`}>
                          {user.kindnessPoints.toLocaleString()}
                        </p>
                        <p className="text-white/80 text-sm">points</p>
                      </div>
                    </div>
                  ))}

                  {/* More ranks */}
                  {leaderboard.slice(3).length > 0 && (
                    <div className="space-y-2">
                      {leaderboard.slice(3, 6).map((user: any, index: number) => (
                        <div
                          key={user.id}
                          className="flex items-center justify-between py-2 border-b border-white/20"
                          data-testid={`leaderboard-rank-${index + 4}`}
                        >
                          <span className="font-semibold">
                            {index + 4}. {user.username}
                          </span>
                          <span className="text-achievement-gold">
                            {user.kindnessPoints.toLocaleString()} pts
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Achievement Showcase */}
          <div className="space-y-6">
            {/* Monthly Achievement */}
            {leaderboard.length > 0 && (
              <div className="bg-gradient-to-br from-achievement-gold to-sunshine-orange rounded-3xl p-6 text-white">
                <div className="text-center">
                  <Crown className="text-4xl mb-4 mx-auto" />
                  <h3 className="text-xl font-bold mb-2">Hero of the Month</h3>
                  <p className="text-lg font-semibold" data-testid="text-hero-of-month">
                    {leaderboard[0]?.username}
                  </p>
                  <p className="text-sm opacity-90">
                    {leaderboard[0]?.kindnessPoints} kindness points earned!
                  </p>
                </div>
              </div>
            )}

            {/* Recent Achievements */}
            <div className="bg-gray-50 rounded-3xl p-6">
              <h3 className="text-xl font-bold text-friendly-dark mb-4">Achievement Types</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-adventure-green rounded-full flex items-center justify-center">
                    <Recycle className="text-white h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Eco Warrior</p>
                    <p className="text-xs text-gray-600">Organize cleanup events</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-quest-purple rounded-full flex items-center justify-center">
                    <BookOpen className="text-white h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Tutor Master</p>
                    <p className="text-xs text-gray-600">Help students learn</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-warm-pink rounded-full flex items-center justify-center">
                    <Heart className="text-white h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Community Builder</p>
                    <p className="text-xs text-gray-600">Connect volunteers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
