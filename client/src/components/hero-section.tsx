import { useQuery } from "@tanstack/react-query";
import { Quote } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import SignupForm from "./signup-form";
import LoginForm from "./login-form";
import { getCurrentUser } from "@/lib/auth";

export default function HeroSection() {
  const currentUser = getCurrentUser();
  const [location] = useLocation();
  const [isLoginMode, setIsLoginMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'login';
  });
  
  const { data: quoteData } = useQuery({
    queryKey: ["/api/quotes/today"],
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-quest-blue via-quest-purple to-adventure-green py-16 lg:py-24">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full animate-bounce-slow"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-achievement-gold rounded-full animate-pulse-gentle"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-warm-pink rounded-full animate-bounce-slow"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Daily Kindness Quote */}
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-12 border border-white/30">
          <Quote className="text-achievement-gold text-2xl mb-4 mx-auto" />
          <h2 className="text-white text-xl md:text-2xl font-bold mb-2">Today's Kindness Quote</h2>
          {quoteData?.quote ? (
            <>
              <p className="text-white/90 text-lg italic" data-testid="text-quote">
                "{quoteData.quote.quote}"
              </p>
              <p className="text-white/70 text-sm mt-2" data-testid="text-author">
                - {quoteData.quote.author}
              </p>
            </>
          ) : (
            <>
              <p className="text-white/90 text-lg italic">
                "No act of kindness, no matter how small, is ever wasted."
              </p>
              <p className="text-white/70 text-sm mt-2">- Aesop</p>
            </>
          )}
        </div>

        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
          Welcome to <span className="text-achievement-gold">Kindness Quest!</span>
        </h1>
        <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
          Join young heroes like you in making the world better! Share community service opportunities, earn Kindness Points, and level up your impact! 🌟
        </p>

        {/* Show login or signup form only if not logged in */}
        {!currentUser && (
          isLoginMode ? (
            <LoginForm 
              onSwitchToSignup={() => setIsLoginMode(false)}
            />
          ) : (
            <SignupForm 
              onSwitchToLogin={() => setIsLoginMode(true)}
            />
          )
        )}
        
        {/* Show welcome message if logged in */}
        {currentUser && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md mx-auto">
            <h3 className="text-2xl font-bold text-friendly-dark mb-4">
              Welcome back, {currentUser.username}! 🎉
            </h3>
            <div className="flex items-center justify-center space-x-4 mb-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-quest-blue" data-testid="text-user-points">
                  {currentUser.kindnessPoints}
                </p>
                <p className="text-sm text-gray-600">Kindness Points</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-quest-purple" data-testid="text-user-level">
                  {currentUser.level}
                </p>
                <p className="text-sm text-gray-600">Level</p>
              </div>
            </div>
            <p className="text-gray-600">Ready to continue your hero journey?</p>
          </div>
        )}
      </div>
    </section>
  );
}
