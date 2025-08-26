import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { setCurrentUser, type AuthUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Mail, Rocket, Lock } from "lucide-react";
import { useLocation } from "wouter";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToSignup?: () => void;
}

export default function LoginForm({ onSuccess, onSwitchToSignup }: LoginFormProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginData) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: (data: { user: AuthUser }) => {
      setCurrentUser(data.user);
      toast({
        title: "Welcome back! 🎉",
        description: "Ready to continue your kindness journey?",
      });
      if (onSuccess) {
        onSuccess();
      } else {
        setLocation("/dashboard");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Please check your email and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginData) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md mx-auto">
      <h3 className="text-2xl font-bold text-friendly-dark mb-6 text-center">
        Welcome Back, Hero!
      </h3>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-login">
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
                    data-testid="input-login-email"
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
                    placeholder="Enter your password"
                    className="border-2 border-gray-200 rounded-xl focus:border-quest-blue focus:outline-none transition-colors"
                    data-testid="input-login-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full bg-gradient-to-r from-adventure-green to-quest-blue text-white py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all transform hover:scale-105"
            data-testid="button-login-submit"
          >
            <Rocket className="mr-2 h-5 w-5" />
            {loginMutation.isPending ? "Logging In..." : "Continue My Quest!"}
          </Button>
        </form>
      </Form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Don't have an account yet?{" "}
          <button
            onClick={onSwitchToSignup}
            className="text-quest-blue font-semibold hover:underline"
            data-testid="button-switch-signup"
          >
            Start your hero journey!
          </button>
        </p>
      </div>
    </div>
  );
}