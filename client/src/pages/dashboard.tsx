import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Star, Clock, CheckCircle, XCircle, AlertCircle, ThumbsUp, Calendar, MapPin, User, Search } from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const currentUser = getCurrentUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  // Query for available opportunities
  const { data: opportunitiesData, isLoading: opportunitiesLoading } = useQuery({
    queryKey: ["/api/posts"],
    queryFn: async () => {
      const response = await fetch("/api/posts?status=approved");
      return response.json();
    },
  });

  // Query for user participations
  const { data: participationsData, isLoading: participationsLoading } = useQuery({
    queryKey: ["/api/users", currentUser?.id, "participations"],
    enabled: !!currentUser,
    queryFn: async () => {
      const response = await fetch(`/api/users/${currentUser?.id}/participations`);
      return response.json();
    },
  });

  if (!currentUser) {
    return null;
  }

  const userPosts = (userPostsData as any)?.posts || [];
  const leaderboard = (leaderboardData as any)?.leaderboard || [];
  const userRank = leaderboard.findIndex((user: any) => user.id === currentUser.id) + 1;
  const opportunities = (opportunitiesData as any)?.posts || [];
  const participations = (participationsData as any)?.participations || [];

  const joinQuestMutation = useMutation({
    mutationFn: async (postId: string) => {
      if (!currentUser) {
        throw new Error("You must be logged in to join a quest!");
      }
      
      const response = await apiRequest("POST", `/api/posts/${postId}/join`, { userId: currentUser.id });
      return await response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Quest Joined Successfully!",
        description: `You earned 25 kindness points! Total points: ${data.totalPoints}. Check your Joined Quests tab to see your participation.`,
      });
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "participations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Join Quest",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleJoinQuest = (postId: string, event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please log in to join community service opportunities.",
        variant: "destructive",
      });
      return;
    }
    
    // Check if already joined
    const alreadyJoined = participations.some((p: any) => p.postId === postId);
    if (alreadyJoined) {
      toast({
        title: "Already Joined",
        description: "You've already joined this quest! Check your Joined Quests tab.",
        variant: "destructive",
      });
      return;
    }
    
    // Show confirmation dialog
    const confirmed = window.confirm("Are you sure you want to join this quest? You'll earn 25 kindness points for participating!");
    if (confirmed) {
      joinQuestMutation.mutate(postId);
    }
  };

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

  // Helper functions for opportunities display
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "park-cleanup":
        return "🌿";
      case "tutoring":
        return "🎓";
      case "donation-drive":
        return "📦";
      case "elderly-care":
        return "👵";
      case "animal-care":
        return "🐾";
      case "food-service":
        return "🍲";
      default:
        return "❤️";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "park-cleanup":
        return "bg-adventure-green";
      case "tutoring":
        return "bg-quest-purple";
      case "donation-drive":
        return "bg-sunshine-orange";
      case "elderly-care":
        return "bg-warm-pink";
      case "animal-care":
        return "bg-quest-blue";
      case "food-service":
        return "bg-achievement-gold";
      default:
        return "bg-gray-500";
    }
  };

  const formatCategoryName = (category: string) => {
    return category
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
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
          {/* Main Content Area with Tabs */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-0">
                <Tabs defaultValue="my-posts" className="w-full">
                  <TabsList className="grid w-full grid-cols-4 p-1 m-4 mb-0 bg-gray-100">
                    <TabsTrigger value="my-posts" data-testid="tab-my-posts">My Posts</TabsTrigger>
                    <TabsTrigger value="opportunities" data-testid="tab-opportunities">Available Opportunities</TabsTrigger>
                    <TabsTrigger value="joined-quests" data-testid="tab-joined-quests">Joined Quests</TabsTrigger>
                    <TabsTrigger value="quizzes" data-testid="tab-quizzes">Quizzes</TabsTrigger>
                  </TabsList>
                  
                  {/* My Posts Tab */}
                  <TabsContent value="my-posts" className="p-6 pt-4">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-friendly-dark">
                        My Community Service Posts
                      </h2>
                      <Link href="/create">
                        <Button className="bg-quest-blue text-white hover:bg-blue-600">
                          Create New Post
                        </Button>
                      </Link>
                    </div>
                    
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
                  </TabsContent>

                  {/* Available Opportunities Tab */}
                  <TabsContent value="opportunities" className="p-6 pt-4">
                    <div className="mb-6">
                      <h2 className="text-2xl font-bold text-friendly-dark mb-2">
                        Available Community Service Opportunities
                      </h2>
                      <p className="text-gray-600">Join these amazing quests to help your community!</p>
                    </div>

                    {opportunitiesLoading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className="bg-white rounded-3xl shadow-lg overflow-hidden">
                            <div className="h-32 bg-gray-200 animate-pulse"></div>
                            <div className="p-4 space-y-3">
                              <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
                              <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : opportunities.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-xl text-gray-600 mb-6">
                          No opportunities available yet. Be the first to create one!
                        </p>
                        <Link href="/create">
                          <Button className="bg-gradient-to-r from-quest-blue to-adventure-green text-white">
                            Create First Opportunity
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {opportunities.slice(0, 6).map((post: any) => (
                            <div
                              key={post.id}
                              className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2"
                              data-testid={`card-opportunity-${post.id}`}
                            >
                              {/* Placeholder image based on category */}
                              <div className={`h-32 ${getCategoryColor(post.category)} flex items-center justify-center`}>
                                <span className="text-4xl">{getCategoryIcon(post.category)}</span>
                              </div>
                              
                              <div className="p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <Badge className={`${getCategoryColor(post.category)} text-white text-xs`}>
                                    {getCategoryIcon(post.category)} {formatCategoryName(post.category)}
                                  </Badge>
                                  <span className="text-achievement-gold font-bold text-sm" data-testid={`text-points-${post.id}`}>
                                    +{post.pointsAwarded || 50} Points
                                  </span>
                                </div>
                                
                                <h3 className="text-lg font-bold text-friendly-dark mb-2" data-testid={`text-title-${post.id}`}>
                                  {post.title}
                                </h3>
                                <p className="text-gray-600 mb-3 text-sm" data-testid={`text-description-${post.id}`}>
                                  {post.description.length > 80 
                                    ? `${post.description.substring(0, 80)}...`
                                    : post.description
                                  }
                                </p>
                                
                                <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                                  <span className="flex items-center">
                                    <Calendar className="mr-1 h-3 w-3" />
                                    {post.date}
                                  </span>
                                  <span className="flex items-center">
                                    <MapPin className="mr-1 h-3 w-3" />
                                    {post.location.length > 15 ? `${post.location.substring(0, 15)}...` : post.location}
                                  </span>
                                </div>
                                
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-6 h-6 bg-quest-blue rounded-full flex items-center justify-center">
                                      <User className="text-white text-xs" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <span className="text-xs font-semibold text-friendly-dark truncate block">
                                        {post.author?.username || "Community Hero"}
                                      </span>
                                    </div>
                                  </div>
                                  <Button 
                                    size="sm" 
                                    className="bg-gradient-to-r from-quest-blue to-adventure-green text-white hover:shadow-md"
                                    onClick={(e) => handleJoinQuest(post.id, e)}
                                    disabled={joinQuestMutation.isPending}
                                    data-testid={`button-join-${post.id}`}
                                  >
                                    {joinQuestMutation.isPending ? "Joining..." : "Join Quest"}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {opportunities.length > 6 && (
                          <div className="text-center mt-8">
                            <Link href="/opportunities">
                              <Button className="bg-gradient-to-r from-quest-blue to-adventure-green text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all transform hover:scale-105">
                                <Search className="mr-2 h-4 w-4" />
                                Explore All Opportunities
                              </Button>
                            </Link>
                          </div>
                        )}
                      </>
                    )}
                  </TabsContent>

                  {/* Joined Quests Tab */}
                  <TabsContent value="joined-quests" className="p-6 pt-4">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-friendly-dark">
                        My Joined Quests
                      </h2>
                    </div>
                    
                    {participationsLoading ? (
                      <div className="text-center py-8">
                        <p className="text-gray-600">Loading your joined quests...</p>
                      </div>
                    ) : participations.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-600 mb-4">
                          You haven't joined any community service opportunities yet.
                        </p>
                        <Button 
                          onClick={() => (document.querySelector('[data-testid="tab-opportunities"]') as HTMLElement)?.click()}
                          className="bg-gradient-to-r from-quest-blue to-adventure-green text-white"
                        >
                          Browse Available Opportunities
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {participations.map((participation: any) => (
                          <div
                            key={participation.id}
                            className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                            data-testid={`joined-quest-${participation.id}`}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold text-lg text-friendly-dark">
                                {participation.post?.title}
                              </h3>
                              <div className="flex items-center space-x-2">
                                <Badge className="bg-adventure-green text-white">
                                  +{participation.pointsEarned} Points Earned
                                </Badge>
                                <Badge className={`${getStatusColor(participation.status)}`}>
                                  {participation.status.charAt(0).toUpperCase() + participation.status.slice(1)}
                                </Badge>
                              </div>
                            </div>
                            
                            <p className="text-gray-600 mb-3">
                              {participation.post?.description}
                            </p>
                            
                            <div className="flex items-center justify-between text-sm text-gray-500">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center">
                                  <Calendar className="mr-1 h-4 w-4" />
                                  Joined: {new Date(participation.joinedAt).toLocaleDateString()}
                                </span>
                                <span className="flex items-center">
                                  <MapPin className="mr-1 h-4 w-4" />
                                  {participation.post?.location}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                {participation.status === "joined" && (
                                  <Button size="sm" variant="outline" className="text-adventure-green border-adventure-green">
                                    Mark as Completed
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  {/* Quizzes Tab */}
                  <TabsContent value="quizzes" className="p-6 pt-4">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-friendly-dark">
                        Knowledge Quizzes
                      </h2>
                      <div className="text-sm text-gray-600">
                        Test your knowledge and earn bonus points!
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        {
                          id: "community-service",
                          name: "Community Service Match Quiz",
                          description: "Match community service activities with their impact",
                          icon: "🤝",
                          difficulty: "Easy",
                          points: 20,
                          questions: "10 Questions"
                        },
                        {
                          id: "kindness-quiz",
                          name: "20-Question Kindness Quiz",
                          description: "Comprehensive quiz about acts of kindness",
                          icon: "💝",
                          difficulty: "Medium",
                          points: 50,
                          questions: "20 Questions"
                        },
                        {
                          id: "animal-quiz",
                          name: "Animal Quiz",
                          description: "Learn about animal welfare and protection",
                          icon: "🐾",
                          difficulty: "Easy",
                          points: 25,
                          questions: "15 Questions"
                        },
                        {
                          id: "environment-quiz",
                          name: "Environment Quiz",
                          description: "Test your environmental awareness",
                          icon: "🌍",
                          difficulty: "Medium",
                          points: 30,
                          questions: "15 Questions"
                        },
                        {
                          id: "education-quiz",
                          name: "Education Quiz",
                          description: "Learn about educational opportunities and access",
                          icon: "📚",
                          difficulty: "Easy",
                          points: 25,
                          questions: "12 Questions"
                        },
                        {
                          id: "health-quiz",
                          name: "Health Quiz",
                          description: "Understand health and wellness topics",
                          icon: "🏥",
                          difficulty: "Medium",
                          points: 35,
                          questions: "18 Questions"
                        },
                        {
                          id: "helping-people",
                          name: "Helping People Quiz",
                          description: "Learn effective ways to help others",
                          icon: "🤲",
                          difficulty: "Easy",
                          points: 30,
                          questions: "16 Questions"
                        }
                      ].map((quiz) => (
                        <div
                          key={quiz.id}
                          className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                          data-testid={`quiz-${quiz.id}`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="text-2xl">{quiz.icon}</div>
                              <div>
                                <h3 className="font-semibold text-lg text-friendly-dark">
                                  {quiz.name}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  {quiz.questions}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge className={`${
                                quiz.difficulty === "Easy" 
                                  ? "bg-adventure-green" 
                                  : "bg-sunshine-orange"
                              } text-white`}>
                                {quiz.difficulty}
                              </Badge>
                            </div>
                          </div>
                          
                          <p className="text-gray-600 mb-4 text-sm">
                            {quiz.description}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <span className="text-achievement-gold font-bold text-sm">
                                +{quiz.points} Points
                              </span>
                            </div>
                            <Button
                              size="sm"
                              className="bg-gradient-to-r from-quest-blue to-adventure-green text-white hover:shadow-md"
                              data-testid={`start-quiz-${quiz.id}`}
                            >
                              Start Quiz
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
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
