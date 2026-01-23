
"use client"

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Car, Shield, TrendingUp, Zap, Users, CheckCircle2 } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 pt-20 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-block px-4 py-2 bg-amber-200 text-amber-900 rounded-full text-sm font-semibold">
                🚗 Peer-to-Peer Car Sharing
              </span>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                Rent Cars From Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-rose-500">Neighbors</span>
              </h1>
            </div>
            <p className="text-xl text-gray-700 leading-relaxed">
              NeighborDrive connects car owners with renters in your community. Earn money by sharing your car, or find affordable rentals nearby—all with AI-powered damage detection for peace of mind.
            </p>
            <div className="flex gap-4 pt-4">
              {session ? (
                <>
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                    onClick={() => router.push("/cars")}
                  >
                    Browse Cars
                  </Button>
                  <Button 
                    size="lg"
                    variant="outline"
                    className="border-orange-300 text-orange-600 hover:bg-orange-50"
                    onClick={() => router.push("/my-cars")}
                  >
                    List Your Car
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    size="lg"
                    className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                    onClick={() => router.push("/login")}
                  >
                    Get Started
                  </Button>
                  <Button 
                    size="lg"
                    variant="outline"
                    className="border-orange-300 text-orange-600 hover:bg-orange-50"
                    onClick={() => router.push("/signup")}
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Right: Visual */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-200 to-rose-200 rounded-3xl blur-2xl opacity-30"></div>
            <div className="relative bg-white rounded-3xl p-8 shadow-2xl border border-orange-100">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-rose-400 rounded-lg flex items-center justify-center text-white">
                    <Car className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">500+ Cars Available</p>
                    <p className="text-sm text-gray-600">In your neighborhood</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-400 rounded-lg flex items-center justify-center text-white">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">2,000+ Trusted Users</p>
                    <p className="text-sm text-gray-600">Community verified</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-pink-400 rounded-lg flex items-center justify-center text-white">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">AI Damage Detection</p>
                    <p className="text-sm text-gray-600">Smart protection system</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-white bg-opacity-60 py-20">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600">Simple, safe, and straightforward</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* For Renters */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-8 border border-blue-200">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white mb-4">
                <span className="text-xl font-bold">1</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Browse & Book</h3>
              <p className="text-gray-700 mb-4">
                Browse available cars in your area, check prices, and book instantly with a few clicks.
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  Filter by features & price
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  Instant confirmation
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  Secure payment
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 border border-purple-200">
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center text-white mb-4">
                <span className="text-xl font-bold">2</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Pickup & Drive</h3>
              <p className="text-gray-700 mb-4">
                Meet the owner, inspect the car, and hit the road. Flexible pickup locations.
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-500" />
                  In-person verification
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-500" />
                  Flexible scheduling
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-500" />
                  24/7 support
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-teal-50 to-green-50 rounded-2xl p-8 border border-teal-200">
              <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center text-white mb-4">
                <span className="text-xl font-bold">3</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Return & Rate</h3>
              <p className="text-gray-700 mb-4">
                Return the car on time, and leave a review. AI checks for any damage.
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-500" />
                  AI damage detection
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-500" />
                  Transparent feedback
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-500" />
                  Instant refund
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-20">
        <h2 className="text-4xl font-bold text-gray-900 mb-16 text-center">Why NeighborDrive?</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Feature 1 */}
          <div className="flex gap-6">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-orange-400 to-rose-400 text-white">
                <TrendingUp className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Earn Extra Income</h3>
              <p className="text-gray-700">
                Turn your unused car into a money-maker. Earn competitive rates and grow your income passively.
              </p>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="flex gap-6">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-blue-400 to-cyan-400 text-white">
                <Zap className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Save on Rentals</h3>
              <p className="text-gray-700">
                Find affordable cars from neighbors instead of expensive rental agencies. Better rates, better service.
              </p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="flex gap-6">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-purple-400 to-pink-400 text-white">
                <Shield className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">AI Damage Detection</h3>
              <p className="text-gray-700">
                Revolutionary AI system automatically detects damage and creates transparency. Protect your investment.
              </p>
            </div>
          </div>

          {/* Feature 4 */}
          <div className="flex gap-6">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-gradient-to-br from-amber-400 to-orange-400 text-white">
                <Users className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Community Trust</h3>
              <p className="text-gray-700">
                Verified users, transparent reviews, and secure payment system. Trust built on the foundation of community.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-orange-500 via-rose-500 to-pink-500 py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Ready to Share or Rent?</h2>
          {/* <p className="text-xl text-white text-opacity-90 mb-8">
            Join thousands of neighbors already using NeighborDrive
          </p> */}
          {!session && (
            <Button 
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 font-semibold"
              onClick={() => router.push("/signup")}
            >
              Get Started Today
            </Button>
          )}
        </div>
      </div>

      <div className="text-center py-6 bg-gray-100 text-gray-600">
        <p>© 2026 NeighborDrive. All rights reserved.</p>
      </div>

      {/* Footer Stats */}
      {/* <div className="bg-gray-900 text-white py-12">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl font-bold text-orange-400">500+</p>
              <p className="text-gray-400">Active Listings</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-rose-400">2K+</p>
              <p className="text-gray-400">Happy Users</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-400">$2M+</p>
              <p className="text-gray-400">Earnings Shared</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-pink-400">99%</p>
              <p className="text-gray-400">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  );
}
