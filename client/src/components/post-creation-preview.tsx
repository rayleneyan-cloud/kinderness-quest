import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { PlusCircle, Heading, Tags, AlignLeft, Calendar, Clock, MapPin, Link as LinkIcon, Shield } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export default function PostCreationPreview() {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    return null; // Don't show this section if user is not logged in
  }

  return (
    <section className="py-16 bg-gradient-to-br from-soft-cream to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-friendly-dark mb-4">
            Share Your Own Community Service Quest!
          </h2>
          <p className="text-xl text-gray-600">Create opportunities for other young heroes to join</p>
        </div>

        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-quest-blue to-adventure-green p-6 text-white">
            <h3 className="text-2xl font-bold text-center">
              <PlusCircle className="mr-2 inline" />
              Create New Opportunity
            </h3>
            <p className="text-center text-white/90 mt-2">
              Our AI will review and improve your post before sharing!
            </p>
          </div>

          <div className="p-8">
            {/* Preview form structure */}
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  <Heading className="text-quest-blue mr-2 inline h-4 w-4" />
                  Opportunity Title
                </label>
                <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                  e.g., Beach Cleanup at Sunset Cove
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  <Tags className="text-quest-purple mr-2 inline h-4 w-4" />
                  Category
                </label>
                <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                  Choose a category...
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  <AlignLeft className="text-adventure-green mr-2 inline h-4 w-4" />
                  Description
                </label>
                <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500 h-24">
                  Tell other heroes about this opportunity...
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  🤖 Our AI will help improve grammar and clarity!
                </p>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <Calendar className="text-sunshine-orange mr-2 inline h-4 w-4" />
                    Date
                  </label>
                  <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                    Select date
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    <Clock className="text-warm-pink mr-2 inline h-4 w-4" />
                    Time
                  </label>
                  <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                    Select time
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  <MapPin className="text-quest-purple mr-2 inline h-4 w-4" />
                  Location
                </label>
                <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                  Where will this take place?
                </div>
              </div>

              {/* Optional Website */}
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  <LinkIcon className="text-adventure-green mr-2 inline h-4 w-4" />
                  Website (Optional)
                </label>
                <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-500">
                  https://example.com
                </div>
              </div>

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

              {/* Call to Action */}
              <div className="text-center">
                <Link href="/create">
                  <Button className="bg-gradient-to-r from-quest-blue to-adventure-green text-white py-4 px-8 rounded-xl font-bold text-lg hover:shadow-lg transition-all transform hover:scale-105">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Create Your Opportunity
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
