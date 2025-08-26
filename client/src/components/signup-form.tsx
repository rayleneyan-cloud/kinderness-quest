import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertUserSchema, type InsertUser } from "@shared/schema";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { setCurrentUser, type AuthUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Cake, Mail, Rocket, User, Lock } from "lucide-react";
import { useLocation } from "wouter";

// Extended form schema with password confirmation
const signupFormSchema = insertUserSchema.extend({
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
});

type SignupFormData = z.infer<typeof signupFormSchema>;

interface SignupFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export default function SignupForm({ onSuccess, onSwitchToLogin }: SignupFormProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      birthdate: "",
      parentalConsent: false,
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: (data: { user: AuthUser }) => {
      setCurrentUser(data.user);
      toast({
        title: "Welcome to Kindness Quest! 🎉",
        description: "Your hero journey begins now!",
      });
      if (onSuccess) {
        onSuccess();
      } else {
        setLocation("/dashboard");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Quest Registration Failed",
        description: error.message || "Please check your information and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SignupFormData) => {
    // Remove confirmPassword before sending to API
    const { confirmPassword, ...userData } = data;
    registerMutation.mutate(userData);
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md mx-auto">
      <h3 className="text-2xl font-bold text-friendly-dark mb-6 text-center">
        Start Your Hero Journey!
      </h3>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-signup">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-sm font-semibold text-gray-700">
                  <User className="text-adventure-green mr-2 h-4 w-4" />
                  Your Name
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your name"
                    className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                    data-testid="input-name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="birthdate"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-sm font-semibold text-gray-700">
                  <Cake className="text-warm-pink mr-2 h-4 w-4" />
                  Your Birthday
                </FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                    data-testid="input-birthdate"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-sm font-semibold text-gray-700">
                  <Mail className="text-quest-blue mr-2 h-4 w-4" />
                  Email Address
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="hero@email.com"
                    className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                    data-testid="input-email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-sm font-semibold text-gray-700">
                  <Lock className="text-sunshine-orange mr-2 h-4 w-4" />
                  Password
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Enter a strong password"
                    className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                    data-testid="input-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
                <div className="text-xs text-gray-500 mt-1">
                  Must be at least 8 characters with uppercase, lowercase, number, and special character
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-sm font-semibold text-gray-700">
                  <Lock className="text-sunshine-orange mr-2 h-4 w-4" />
                  Confirm Password
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Confirm your password"
                    className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                    data-testid="input-confirm-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="parentalConsent"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="mt-1"
                    data-testid="checkbox-consent"
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel className="text-sm text-gray-700">
                    I have my parent or guardian's permission to join Kindness Quest
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={registerMutation.isPending}
            className="w-full bg-gradient-to-r from-adventure-green to-quest-blue text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all transform hover:scale-105"
            data-testid="button-submit"
          >
            <Rocket className="mr-2 h-5 w-5" />
            {registerMutation.isPending ? "Starting Quest..." : "Begin My Quest!"}
          </Button>
        </form>
      </Form>

      <p className="text-xs text-gray-500 mt-4 text-center">
        Must be under 18 to join. We keep you safe with AI content moderation! 🛡️
      </p>

      {onSwitchToLogin && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <button
              onClick={onSwitchToLogin}
              className="text-quest-blue font-semibold hover:underline"
              data-testid="button-switch-login"
            >
              Log in here!
            </button>
          </p>
        </div>
      )}
    </div>
  );
}
