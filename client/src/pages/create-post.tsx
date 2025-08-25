import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertPostSchema, type InsertPost } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { getCurrentUser, setCurrentUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle, Heading, Tags, AlignLeft, Calendar, Clock, MapPin, Link as LinkIcon, Shield, Send } from "lucide-react";

export default function CreatePost() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentUser = getCurrentUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setLocation("/");
    }
  }, [currentUser, setLocation]);

  const form = useForm<InsertPost>({
    resolver: zodResolver(insertPostSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      date: "",
      time: "",
      location: "",
      website: "",
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: InsertPost) => {
      setIsSubmitting(true);
      const response = await apiRequest("POST", "/api/posts", {
        ...data,
        authorId: currentUser?.id,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setIsSubmitting(false);
      const { post, moderation } = data;
      
      // Update user points if approved
      if (moderation.isApproved && moderation.pointsAwarded > 0 && currentUser) {
        const updatedUser = {
          ...currentUser,
          kindnessPoints: currentUser.kindnessPoints + moderation.pointsAwarded,
          level: Math.floor((currentUser.kindnessPoints + moderation.pointsAwarded) / 100) + 1,
        };
        setCurrentUser(updatedUser);
      }

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });

      if (moderation.isApproved) {
        toast({
          title: "Quest Created Successfully! 🎉",
          description: `Your post has been approved and you earned ${moderation.pointsAwarded} Kindness Points!`,
        });
      } else {
        toast({
          title: "Quest Under Review",
          description: moderation.reason || "Your post is being reviewed by our AI moderator.",
          variant: "destructive",
        });
      }
      
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      setIsSubmitting(false);
      toast({
        title: "Failed to Create Quest",
        description: error.message || "Please check your information and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertPost) => {
    createPostMutation.mutate(data);
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-soft-cream">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="shadow-2xl">
          <CardHeader className="bg-gradient-to-r from-quest-blue to-adventure-green text-white rounded-t-lg">
            <CardTitle className="text-2xl font-bold text-center flex items-center justify-center">
              <PlusCircle className="mr-2" />
              Create New Community Service Opportunity
            </CardTitle>
            <p className="text-center text-white/90 mt-2">
              Our AI will review and improve your post before sharing!
            </p>
          </CardHeader>
          
          <CardContent className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-create-post">
                {/* Title */}
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                        <Heading className="text-quest-blue mr-2 h-4 w-4" />
                        Opportunity Title
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Beach Cleanup at Sunset Cove"
                          className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                          data-testid="input-title"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Category */}
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                        <Tags className="text-quest-purple mr-2 h-4 w-4" />
                        Category
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="border-2 border-gray-200 rounded-xl focus:border-quest-blue" data-testid="select-category">
                            <SelectValue placeholder="Choose a category..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="park-cleanup">Park & Environment Cleanup</SelectItem>
                          <SelectItem value="tutoring">Tutoring & Education</SelectItem>
                          <SelectItem value="donation-drive">Donation Drives</SelectItem>
                          <SelectItem value="elderly-care">Elderly Care & Support</SelectItem>
                          <SelectItem value="animal-care">Animal Care & Shelters</SelectItem>
                          <SelectItem value="food-service">Food Banks & Soup Kitchens</SelectItem>
                          <SelectItem value="other">Other Community Service</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                        <AlignLeft className="text-adventure-green mr-2 h-4 w-4" />
                        Description
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          placeholder="Tell other heroes about this opportunity! What will you do? When and where? What should they bring?"
                          className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors resize-none"
                          data-testid="textarea-description"
                          {...field}
                        />
                      </FormControl>
                      <p className="text-sm text-gray-500 mt-2">
                        🤖 Our AI will help improve grammar and clarity!
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date and Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                          <Calendar className="text-sunshine-orange mr-2 h-4 w-4" />
                          Date
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                            data-testid="input-date"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                          <Clock className="text-warm-pink mr-2 h-4 w-4" />
                          Time
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="time"
                            className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                            data-testid="input-time"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Location */}
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                        <MapPin className="text-quest-purple mr-2 h-4 w-4" />
                        Location
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Where will this take place?"
                          className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                          data-testid="input-location"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Optional Website */}
                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-sm font-bold text-gray-700">
                        <LinkIcon className="text-adventure-green mr-2 h-4 w-4" />
                        Website (Optional)
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://example.com"
                          className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                          data-testid="input-website"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* AI Moderation Notice */}
                <div className="bg-blue-50 border-2 border-quest-blue rounded-xl p-4">
                  <div className="flex items-start space-x-3">
                    <Shield className="text-quest-blue text-xl mt-1 h-6 w-6" />
                    <div>
                      <h4 className="font-bold text-quest-blue mb-2">AI Content Review</h4>
                      <p className="text-sm text-gray-700">
                        Before your post goes live, our AI will:
                      </p>
                      <ul className="text-sm text-gray-700 mt-2 space-y-1">
                        <li>✅ Make sure it's appropriate and community service related</li>
                        <li>✅ Fix any grammar or spelling mistakes</li>
                        <li>✅ Improve clarity so everyone can understand</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-quest-blue to-adventure-green text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all transform hover:scale-105"
                  data-testid="button-submit"
                >
                  <Send className="mr-2 h-5 w-5" />
                  {isSubmitting ? "Submitting for Review..." : "Submit for Review & Publishing"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}
