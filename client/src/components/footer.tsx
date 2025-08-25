import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-friendly-dark text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-quest-blue to-adventure-green p-2 rounded-xl">
                <Heart className="text-white text-xl" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Kindness Quest</h3>
                <p className="text-gray-400 text-sm">Young Heroes Unite!</p>
              </div>
            </div>
            <p className="text-gray-400">
              Empowering young people to make a positive impact in their communities through safe, moderated opportunities.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="/opportunities" className="hover:text-white transition-colors">
                  Browse Opportunities
                </a>
              </li>
              <li>
                <a href="/create" className="hover:text-white transition-colors">
                  Create Post
                </a>
              </li>
              <li>
                <a href="/dashboard" className="hover:text-white transition-colors">
                  Leaderboard
                </a>
              </li>
              <li>
                <a href="/dashboard" className="hover:text-white transition-colors">
                  My Profile
                </a>
              </li>
            </ul>
          </div>

          {/* Safety */}
          <div>
            <h4 className="font-bold text-lg mb-4">Safety First</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Community Guidelines
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Report Content
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Parent Resources
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-lg mb-4">Get Help</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Contact Support
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Feedback
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  About Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          <p>
            &copy; 2024 Kindness Quest. Made with{" "}
            <Heart className="inline h-4 w-4 text-warm-pink" /> for young community heroes.
          </p>
          <p className="mt-2 text-sm">
            AI-powered content moderation keeps our community safe and positive.
          </p>
        </div>
      </div>
    </footer>
  );
}
