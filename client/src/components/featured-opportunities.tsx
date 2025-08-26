import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, User, Search } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { getCurrentUser } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";

export default function FeaturedOpportunities() {
  const currentUser = getCurrentUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
        title: "Quest Joined! 🎉",
        description: `${data.message} You now have ${data.totalPoints} total Kindness Points!`,
      });
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser?.id, "participations"] });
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
    
    joinQuestMutation.mutate(postId);
  };

  const { data: postsData, isLoading } = useQuery({
    queryKey: ["/api/posts"],
    queryFn: async () => {
      const response = await fetch("/api/posts?status=approved");
      return response.json();
    },
  });

  const posts = postsData?.posts?.slice(0, 6) || [];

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

  if (isLoading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-friendly-dark mb-4">
              Featured Community Service Opportunities
            </h2>
            <p className="text-xl text-gray-600">Loading amazing quests...</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl shadow-lg overflow-hidden">
                <div className="h-48 bg-gray-200 animate-pulse"></div>
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-friendly-dark mb-4">
            Featured Community Service Opportunities
          </h2>
          <p className="text-xl text-gray-600">Join these amazing quests to help your community!</p>
        </div>

        {posts.length === 0 ? (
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post: any) => (
                <div
                  key={post.id}
                  className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2"
                  data-testid={`card-opportunity-${post.id}`}
                >
                  {/* Placeholder image based on category */}
                  <div className={`h-48 ${getCategoryColor(post.category)} flex items-center justify-center`}>
                    <span className="text-6xl">{getCategoryIcon(post.category)}</span>
                  </div>
                  
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <Badge className={`${getCategoryColor(post.category)} text-white`}>
                        {getCategoryIcon(post.category)} {formatCategoryName(post.category)}
                      </Badge>
                      <span className="text-achievement-gold font-bold" data-testid={`text-points-${post.id}`}>
                        +{post.pointsAwarded || 50} Points
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-friendly-dark mb-2" data-testid={`text-title-${post.id}`}>
                      {post.title}
                    </h3>
                    <p className="text-gray-600 mb-4" data-testid={`text-description-${post.id}`}>
                      {post.description.length > 100 
                        ? `${post.description.substring(0, 100)}...`
                        : post.description
                      }
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <span className="flex items-center">
                        <Calendar className="mr-1 h-4 w-4" />
                        {post.date} at {post.time}
                      </span>
                      <span className="flex items-center">
                        <MapPin className="mr-1 h-4 w-4" />
                        {post.location}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-quest-blue rounded-full flex items-center justify-center">
                          <User className="text-white text-xs" />
                        </div>
                        <span className="text-sm font-semibold" data-testid={`text-author-${post.id}`}>
                          {post.author?.username || "Community Hero"}
                        </span>
                      </div>
                      <Button
                        className="bg-quest-blue text-white hover:bg-blue-600"
                        data-testid={`button-join-${post.id}`}
                        onClick={(e) => handleJoinQuest(post.id, e)}
                        disabled={joinQuestMutation.isPending}
                      >
                        {joinQuestMutation.isPending ? "Joining..." : "Join Quest"}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-12">
              <Link href="/opportunities">
                <Button className="bg-gradient-to-r from-quest-blue to-adventure-green text-white px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all transform hover:scale-105">
                  <Search className="mr-2 h-5 w-5" />
                  Explore All Opportunities
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
