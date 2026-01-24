import { Bot } from "lucide-react";
import { UserNav } from "@/components/user-nav";
import Link from "next/link";

export function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white/75 backdrop-blur-lg sticky top-0 z-50">
      <div className="flex h-16 items-center px-4 md:px-8 max-w-7xl mx-auto">
        {/* LEFT: Brand / Logo */}
        <div className="flex items-center gap-2 font-bold text-xl mr-8">
          <Link href="/" className="hidden md:inline-block hover:opacity-70 transition">
            NeighborDrive
          </Link>
        </div>

        {/* CENTER: Navigation Links */}
        <div className="flex-1 flex justify-center gap-6 items-center">
          <Link 
            href="/" 
            className="text-sm font-medium text-gray-700 hover:text-black transition"
          >
            Home
          </Link>
          <Link 
            href="/cars" 
            className="text-sm font-medium text-gray-700 hover:text-black transition"
          >
            Browse Cars
          </Link>
          <Link 
            href="/my-cars" 
            className="text-sm font-medium text-gray-700 hover:text-black transition"
          >
            My Cars
          </Link>
          <Link 
            href="/my-rentals" 
            className="text-sm font-medium text-gray-700 hover:text-black transition"
          >
            My Rentals
          </Link>
        </div>

        {/* RIGHT: User Nav */}
        <div className="ml-auto flex items-center space-x-4">
          <UserNav />
        </div>
      </div>
    </nav>
  );
}
