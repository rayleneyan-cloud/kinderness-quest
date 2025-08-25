import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trophy, Medal, Crown, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

interface LeaderboardProps {
  limit?: number;
  showTitle?: boolean;
  compact?: boolean;
  className?: string;
}

export default function Leaderboard({ 
  limit = 10, 
  showTitle = true, 
  compact = false, 
  className = "" 
}: LeaderboardProps) {
  const currentUser = getCurrentUser();
  
  const { data: leaderboardData, isLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
    queryFn: async () => {
      const response = await fetch(`/api/leaderboard?limit=${limit}`);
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
        return "bg-achievement-gold text-friendly-dark";
      case 2:
        return "bg-gray-300 text-friendly-dark";
      case 3:
        return "bg-orange-400 text-white";
      default:
        return "bg-gray-200 text-friendly-dark";
    }
  };

  const getBackgroundColor = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) {
      return "bg-quest-blue/10 border-2 border-quest-blue";
    }
    return rank === 1 ? "bg-white/20" : "bg-white/10";
  };

  if (isLoading) {
    return (
      <Card className={className}>
        {showTitle && (
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-bold text-friendly-dark">
              <Trophy className="text-achievement-gold mr-2" />
              Kindness Champions
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: Math.min(5, limit) }).map((_, i) => (
              <div key={i} className="flex items-center space-x-3 p-3 bg-gray-100 rounded-lg animate-pulse">
                <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                <div className="flex-grow">
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
                <div className="h-4 bg-gray-300 rounded w-16"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (leaderboard.length === 0) {
    return (
      <Card className={className}>
        {showTitle && (
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-bold text-friendly-dark">
              <Trophy className="text-achievement-gold mr-2" />
              Kindness Champions
            </CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="text-center py-8">
            <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">No heroes on the leaderboard yet!</p>
            <p className="text-gray-500 text-sm">
              Create community service posts to earn your place here.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center text-xl font-bold text-friendly-dark">
            <Trophy className="text-achievement-gold mr-2" />
            Kindness Champions
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-3">
          {/* Top 3 with special styling */}
          {!compact && leaderboard.slice(0, 3).map((user: any, index: number) => (
            <div
              key={user.id}
              className={`flex items-center space-x-4 ${getBackgroundColor(index + 1, user.id === currentUser?.id)} rounded-2xl p-4`}
              data-testid={`leaderboard-rank-${index + 1}`}
            >
              <div className="flex-shrink-0">
                <div className={`w-12 h-12 ${getRankColor(index + 1)} rounded-full flex items-center justify-center font-bold text-lg`}>
                  {getRankIcon(index + 1)}
                </div>
              </div>
              <div className="flex-grow">
                <h4 className="font-bold text-lg text-white" data-testid={`text-username-${index + 1}`}>
                  {user.username}
                  {user.id === currentUser?.id && (
                    <span className="text-achievement-gold ml-2">(You)</span>
                  )}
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

          {/* Remaining ranks */}
          {leaderboard.slice(compact ? 0 : 3).map((user: any, index: number) => {
            const actualRank = compact ? index + 1 : index + 4;
            const isCurrentUser = user.id === currentUser?.id;
            
            return (
              <div
                key={user.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  isCurrentUser 
                    ? "bg-quest-blue/10 border-2 border-quest-blue" 
                    : "bg-gray-50"
                }`}
                data-testid={`leaderboard-rank-${actualRank}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 ${getRankColor(actualRank)} rounded-full flex items-center justify-center font-bold text-sm`}>
                    {getRankIcon(actualRank)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-friendly-dark">
                      {user.username}
                      {isCurrentUser && (
                        <span className="text-quest-blue ml-1">(You)</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">Level {user.level}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-achievement-gold">
                    {user.kindnessPoints.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Top Hero Highlight */}
        {!compact && leaderboard.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="bg-gradient-to-r from-achievement-gold to-sunshine-orange rounded-lg p-4 text-center text-white">
              <Crown className="h-8 w-8 mx-auto mb-2" />
              <h3 className="font-bold text-lg">Hero of the Month</h3>
              <p className="font-semibold" data-testid="text-hero-of-month">
                {leaderboard[0].username}
              </p>
              <p className="text-sm opacity-90">
                {leaderboard[0].kindnessPoints.toLocaleString()} kindness points!
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
