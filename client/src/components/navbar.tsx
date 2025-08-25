import { Link, useLocation } from "wouter";
import { getCurrentUser, logout } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Heart, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const [, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const currentUser = getCurrentUser();

  const handleLogin = () => {
    setLocation("/?mode=login");
  };

  const handleJoinQuest = () => {
    setLocation("/");
  };

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <nav className="bg-white shadow-lg border-b-4 border-quest-blue sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
            <div className="bg-gradient-to-r from-quest-blue to-adventure-green p-2 rounded-xl">
              <Heart className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-friendly-dark">Kindness Quest</h1>
              <p className="text-xs text-gray-600 hidden sm:block">Community Heroes Unite!</p>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <>
                <Link href="/dashboard" data-testid="link-dashboard">
                  <Button variant="ghost" className="text-friendly-dark hover:text-quest-blue">
                    Dashboard
                  </Button>
                </Link>
                <Link href="/opportunities" data-testid="link-opportunities">
                  <Button variant="ghost" className="text-friendly-dark hover:text-quest-blue">
                    Opportunities
                  </Button>
                </Link>
                <Link href="/create" data-testid="link-create">
                  <Button variant="ghost" className="text-friendly-dark hover:text-quest-blue">
                    Create Post
                  </Button>
                </Link>
                <div className="flex items-center space-x-2 px-3 py-1 bg-achievement-gold rounded-full">
                  <span className="text-sm font-semibold text-friendly-dark" data-testid="text-username">
                    {currentUser.username}
                  </span>
                  <span className="text-xs text-friendly-dark" data-testid="text-points">
                    {currentUser.kindnessPoints} pts
                  </span>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="border-quest-blue text-quest-blue hover:bg-quest-blue hover:text-white"
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={handleLogin}
                  className="bg-quest-blue text-white hover:bg-blue-600"
                  data-testid="button-login"
                >
                  Log In
                </Button>
                <Button
                  onClick={handleJoinQuest}
                  className="bg-gradient-to-r from-sunshine-orange to-warm-pink text-white hover:shadow-lg transition-all transform hover:scale-105"
                  data-testid="button-join"
                >
                  Join Quest
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden pb-4">
            {currentUser ? (
              <div className="space-y-2">
                <Link href="/dashboard" data-testid="link-dashboard-mobile">
                  <Button variant="ghost" className="w-full text-left justify-start">
                    Dashboard
                  </Button>
                </Link>
                <Link href="/opportunities" data-testid="link-opportunities-mobile">
                  <Button variant="ghost" className="w-full text-left justify-start">
                    Opportunities
                  </Button>
                </Link>
                <Link href="/create" data-testid="link-create-mobile">
                  <Button variant="ghost" className="w-full text-left justify-start">
                    Create Post
                  </Button>
                </Link>
                <div className="flex items-center justify-between px-3 py-2 bg-achievement-gold rounded-lg">
                  <span className="font-semibold text-friendly-dark" data-testid="text-username-mobile">
                    {currentUser.username}
                  </span>
                  <span className="text-sm text-friendly-dark" data-testid="text-points-mobile">
                    {currentUser.kindnessPoints} pts
                  </span>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="w-full border-quest-blue text-quest-blue hover:bg-quest-blue hover:text-white"
                  data-testid="button-logout-mobile"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Button
                  onClick={handleLogin}
                  className="w-full bg-quest-blue text-white hover:bg-blue-600"
                  data-testid="button-login-mobile"
                >
                  Log In
                </Button>
                <Button
                  onClick={handleJoinQuest}
                  className="w-full bg-gradient-to-r from-sunshine-orange to-warm-pink text-white"
                  data-testid="button-join-mobile"
                >
                  Join Quest
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
