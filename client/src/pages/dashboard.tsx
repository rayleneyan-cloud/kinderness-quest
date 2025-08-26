import { useQuery, useMutation } from "@tanstack/react-query";
import { getCurrentUser } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Clock, CheckCircle, XCircle, AlertCircle, ThumbsUp } from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const currentUser = getCurrentUser();
  const { toast } = useToast();

  useEffect(() => {
    if (!currentUser) {
      setLocation("/");
    }
  }, [currentUser, setLocation]);

  const { data: userPostsData } = useQuery({
    queryKey: ["/api/posts/user", currentUser?.id],
    enabled: !!currentUser,
  });

  const { data: leaderboardData } = useQuery({
    queryKey: ["/api/leaderboard"],
  });

  if (!currentUser) {
    return null;
  }

  const userPosts = (userPostsData as any)?.posts || [];
  const leaderboard = (leaderboardData as any)?.leaderboard || [];
  const userRank = leaderboard.findIndex((user: any) => user.id === currentUser.id) + 1;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const approvePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest("POST", `/api/posts/${postId}/approve`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts/user", currentUser?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      toast({
        title: "Post Approved!",
        description: "Your post has been approved and you've earned kindness points!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to approve post",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-soft-cream">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-quest-blue to-adventure-green text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">Kindness Points</p>
                  <p className="text-3xl font-bold" data-testid="text-user-total-points">
                    {currentUser.kindnessPoints}
                  </p>
                </div>
                <Star className="h-8 w-8 text-achievement-gold" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-quest-purple to-warm-pink text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">Hero Level</p>
                  <p className="text-3xl font-bold" data-testid="text-user-hero-level">
                    {currentUser.level}
                  </p>
                </div>
                <Trophy className="h-8 w-8 text-achievement-gold" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-sunshine-orange to-achievement-gold text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">Posts Created</p>
                  <p className="text-3xl font-bold" data-testid="text-user-posts-count">
                    {userPosts.length}
                  </p>
                </div>
                <AlertCircle className="h-8 w-8 text-white" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-adventure-green to-quest-blue text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm">Leaderboard Rank</p>
                  <p className="text-3xl font-bold" data-testid="text-user-rank">
                    {userRank > 0 ? `#${userRank}` : "Unranked"}
                  </p>
                </div>
                <Trophy className="h-8 w-8 text-achievement-gold" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* My Posts */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-2xl font-bold text-friendly-dark">
                  My Community Service Posts
                </CardTitle>
                <Link href="/create">
                  <Button className="bg-quest-blue text-white hover:bg-blue-600">
                    Create New Post
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {userPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">
                      You haven't created any community service opportunities yet.
                    </p>
                    <Link href="/create">
                      <Button className="bg-gradient-to-r from-quest-blue to-adventure-green text-white">
                        Create Your First Post
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userPosts.map((post: any) => (
                      <div
                        key={post.id}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                        data-testid={`user-post-${post.id}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg text-friendly-dark">
                            {post.title}
                          </h3>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(post.status)}
                            <Badge className={getStatusColor(post.status)}>
                              {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 mb-3 line-clamp-2">
                          {post.description}
                        </p>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>{post.date} at {post.time}</span>
                          {post.status === "approved" && (
                            <span className="text-achievement-gold font-semibold">
                              +{post.pointsAwarded} points earned
                            </span>
                          )}
                        </div>
                        
                        {post.status === "pending" && (
                          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-yellow-800">
                                <strong>Status:</strong> Waiting for AI moderation (OpenAI quota limit reached)
                              </p>
                              <Button
                                size="sm"
                                onClick={() => approvePostMutation.mutate(post.id)}
                                disabled={approvePostMutation.isPending}
                                className="bg-green-600 hover:bg-green-700 text-white"
                                data-testid={`button-approve-${post.id}`}
                              >
                                <ThumbsUp className="h-4 w-4 mr-1" />
                                Approve Now
                              </Button>
                            </div>
                          </div>
                        )}

                        {post.status === "rejected" && post.moderationReason && (
                          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm text-red-800">
                              <strong>Reason for rejection:</strong> {post.moderationReason}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Leaderboard */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold text-friendly-dark flex items-center">
                  <Trophy className="text-achievement-gold mr-2" />
                  Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                {leaderboard.length === 0 ? (
                  <p className="text-gray-600 text-center">No heroes on the leaderboard yet!</p>
                ) : (
                  <div className="space-y-3">
                    {leaderboard.slice(0, 10).map((user: any, index: number) => (
                      <div
                        key={user.id}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          user.id === currentUser.id 
                            ? "bg-quest-blue/10 border-2 border-quest-blue" 
                            : "bg-gray-50"
                        }`}
                        data-testid={`leaderboard-item-${index + 1}`}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="font-bold text-lg">
                            {index + 1}.
                          </span>
                          <div>
                            <p className="font-semibold text-sm">
                              {user.username}
                              {user.id === currentUser.id && (
                                <span className="text-quest-blue ml-1">(You)</span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">Level {user.level}</p>
                          </div>
                        </div>
                        <span className="font-bold text-achievement-gold">
                          {user.kindnessPoints}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
