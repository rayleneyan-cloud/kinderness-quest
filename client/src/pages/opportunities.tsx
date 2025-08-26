import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import OpportunityCard from "@/components/opportunity-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Filter, MapPin, Calendar, Users } from "lucide-react";
import { Link } from "wouter";
import { getCurrentUser } from "@/lib/auth";

export default function Opportunities() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const currentUser = getCurrentUser();

  const { data: postsData, isLoading } = useQuery({
    queryKey: ["/api/posts"],
    queryFn: async () => {
      const response = await fetch("/api/posts?status=approved");
      return response.json();
    },
  });

  const { data: statsData } = useQuery({
    queryKey: ["/api/stats"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const posts = (postsData as any)?.posts || [];
  const stats = (statsData as any)?.stats || {
    activeOpportunities: 0,
    totalHeroes: 0,
    totalKindnessPoints: 0,
  };

  // Filter and sort posts
  const filteredPosts = posts
    .filter((post: any) => {
      const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           post.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           post.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || selectedCategory === "all" || post.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "oldest":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "points":
          return (b.pointsAwarded || 0) - (a.pointsAwarded || 0);
        default:
          return 0;
      }
    });

  const categories = [
    { value: "park-cleanup", label: "Park & Environment Cleanup", icon: "🌿" },
    { value: "tutoring", label: "Tutoring & Education", icon: "🎓" },
    { value: "donation-drive", label: "Donation Drives", icon: "📦" },
    { value: "elderly-care", label: "Elderly Care & Support", icon: "👵" },
    { value: "animal-care", label: "Animal Care & Shelters", icon: "🐾" },
    { value: "food-service", label: "Food Banks & Soup Kitchens", icon: "🍲" },
    { value: "other", label: "Other Community Service", icon: "❤️" },
  ];

  return (
    <div className="min-h-screen bg-soft-cream">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-friendly-dark mb-4">
            Community Service <span className="text-quest-blue">Opportunities</span>
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Find amazing ways to help your community and earn Kindness Points!
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto mb-8">
            <div className="bg-quest-blue text-white rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <Calendar className="h-6 w-6 mr-2" />
                <span className="text-2xl font-bold" data-testid="text-active-opportunities">
                  {stats.activeOpportunities}
                </span>
              </div>
              <p className="text-sm">Active Quests</p>
            </div>
            
            <div className="bg-adventure-green text-white rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <Users className="h-6 w-6 mr-2" />
                <span className="text-2xl font-bold" data-testid="text-total-heroes">
                  {stats.totalHeroes}
                </span>
              </div>
              <p className="text-sm">Young Heroes</p>
            </div>
            
            <div className="bg-sunshine-orange text-white rounded-lg p-4">
              <div className="flex items-center justify-center mb-2">
                <MapPin className="h-6 w-6 mr-2" />
                <span className="text-2xl font-bold" data-testid="text-filtered-count">
                  {filteredPosts.length}
                </span>
              </div>
              <p className="text-sm">Available Now</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center text-xl font-bold text-friendly-dark">
              <Filter className="mr-2 h-5 w-5" />
              Find Your Perfect Quest
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search opportunities, locations, or activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-2 border-gray-200 rounded-xl focus:border-quest-blue"
                    data-testid="input-search"
                  />
                </div>
              </div>
              
              {/* Category Filter */}
              <div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="border-2 border-gray-200 rounded-xl focus:border-quest-blue" data-testid="select-category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.icon} {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {/* Sort */}
              <div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="border-2 border-gray-200 rounded-xl focus:border-quest-blue" data-testid="select-sort">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="points">Most Points</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Clear Filters */}
            {(searchTerm || selectedCategory) && (
              <div className="mt-4">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("");
                  }}
                  className="text-quest-blue border-quest-blue hover:bg-quest-blue hover:text-white"
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="h-48 bg-gray-200 animate-pulse"></div>
                <CardContent className="p-6 space-y-4">
                  <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="mb-6">
                <Search className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-700 mb-2">No opportunities found</h3>
                <p className="text-gray-600">
                  {searchTerm || selectedCategory 
                    ? "Try adjusting your search terms or filters"
                    : "Be the first to create a community service opportunity!"
                  }
                </p>
              </div>
              {currentUser && (
                <Link href="/create">
                  <Button className="bg-gradient-to-r from-quest-blue to-adventure-green text-white">
                    Create New Opportunity
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600" data-testid="text-results-count">
                Showing {filteredPosts.length} of {posts.length} opportunities
              </p>
              {currentUser && (
                <Link href="/create">
                  <Button className="bg-quest-blue text-white hover:bg-blue-600">
                    Create New Opportunity
                  </Button>
                </Link>
              )}
            </div>

            {/* Opportunities Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post: any) => (
                <OpportunityCard 
                  key={post.id} 
                  post={post} 
                  data-testid={`opportunity-card-${post.id}`}
                />
              ))}
            </div>

            {/* Load More (if needed for pagination in future) */}
            {filteredPosts.length >= 9 && (
              <div className="text-center mt-12">
                <Button variant="outline" className="border-quest-blue text-quest-blue hover:bg-quest-blue hover:text-white">
                  Load More Opportunities
                </Button>
              </div>
            )}
          </>
        )}
      </div>
      
      <Footer />
    </div>
  );
}
