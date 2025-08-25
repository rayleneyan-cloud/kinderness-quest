import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, MapPin, User, ExternalLink, Clock } from "lucide-react";

interface OpportunityCardProps {
  post: {
    id: string;
    title: string;
    description: string;
    category: string;
    date: string;
    time: string;
    location: string;
    website?: string;
    pointsAwarded?: number;
    author?: {
      username: string;
      level: number;
    };
  };
  showJoinButton?: boolean;
  compact?: boolean;
  className?: string;
}

export default function OpportunityCard({ 
  post, 
  showJoinButton = true, 
  compact = false,
  className = "",
  ...props 
}: OpportunityCardProps) {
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

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    try {
      const [hours, minutes] = timeString.split(':');
      const date = new Date();
      date.setHours(parseInt(hours), parseInt(minutes));
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
    } catch {
      return timeString;
    }
  };

  return (
    <Card 
      className={`overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2 ${className}`}
      {...props}
    >
      {/* Category Header */}
      <div className={`h-${compact ? '32' : '48'} ${getCategoryColor(post.category)} flex items-center justify-center`}>
        <span className={`text-${compact ? '4xl' : '6xl'}`}>
          {getCategoryIcon(post.category)}
        </span>
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <Badge className={`${getCategoryColor(post.category)} text-white`}>
            {getCategoryIcon(post.category)} {formatCategoryName(post.category)}
          </Badge>
          <span className="text-achievement-gold font-bold" data-testid={`text-points-${post.id}`}>
            +{post.pointsAwarded || 50} Points
          </span>
        </div>
        
        <h3 className={`${compact ? 'text-lg' : 'text-xl'} font-bold text-friendly-dark mb-2 line-clamp-2`} data-testid={`text-title-${post.id}`}>
          {post.title}
        </h3>
        
        <p className={`text-gray-600 mb-4 ${compact ? 'text-sm line-clamp-2' : 'line-clamp-3'}`} data-testid={`text-description-${post.id}`}>
          {post.description}
        </p>
        
        {/* Date, Time, Location */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
            <span>{formatDate(post.date)}</span>
            <Clock className="ml-4 mr-2 h-4 w-4 flex-shrink-0" />
            <span>{formatTime(post.time)}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-500">
            <MapPin className="mr-2 h-4 w-4 flex-shrink-0" />
            <span className="truncate">{post.location}</span>
          </div>
        </div>

        {/* Website Link */}
        {post.website && (
          <div className="mb-4">
            <a 
              href={post.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-sm text-quest-blue hover:text-blue-600 transition-colors"
              data-testid={`link-website-${post.id}`}
            >
              <ExternalLink className="mr-1 h-3 w-3" />
              Visit Website
            </a>
          </div>
        )}
        
        {/* Author and Join Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-quest-blue rounded-full flex items-center justify-center flex-shrink-0">
              <User className="text-white text-xs" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-sm font-semibold text-friendly-dark truncate block" data-testid={`text-author-${post.id}`}>
                {post.author?.username || "Community Hero"}
              </span>
              {post.author?.level && (
                <span className="text-xs text-gray-500">
                  Level {post.author.level}
                </span>
              )}
            </div>
          </div>
          
          {showJoinButton && (
            <Button
              className="bg-quest-blue text-white hover:bg-blue-600 flex-shrink-0"
              size={compact ? "sm" : "default"}
              data-testid={`button-join-${post.id}`}
            >
              Join Quest
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
