import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Globe, Gift } from 'lucide-react';
import NetflixLogo from '../components/NetflixLogo';

const Landing = () => {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleGetStarted = (e) => {
    e.preventDefault();
    if (email.trim()) {
      navigate(`/register?email=${encodeURIComponent(email.trim())}`);
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Top Banner Offer */}
      <div className="w-full bg-gradient-to-r from-purple-700 via-pink-700 to-red-600 text-white text-xs sm:text-sm py-2 px-4 flex items-center justify-center gap-2 font-medium z-30 shadow-md">
        <Gift className="w-4 h-4 animate-bounce" />
        <span>New to Netflix? Try 14 days for ₹0.</span>
      </div>

      {/* Hero Poster Grid Background */}
      <div className="absolute inset-0 z-0 bg-[url('https://assets.nflxext.com/ffe/siteui/vlv3/913b5b96-3f60-4970-96b0-9b37803328e1/1816e87f-e224-4f05-87d2-646b9a895b6c/IN-en-20240527-popsignuptwoweeks-perspective_alpha_website_large.jpg')] bg-cover bg-center opacity-40 scale-105">
        {/* Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/80" />
      </div>

      {/* Header Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
        {/* Netflix Logo */}
        <Link to="/" className="flex items-center">
          <NetflixLogo className="h-8 md:h-12 text-red-600" />
        </Link>

        {/* Header Right Actions */}
        <div className="flex items-center gap-4">
          {/* Language Selector Dropdown */}
          <div className="relative hidden sm:flex items-center">
            <Globe className="w-4 h-4 absolute left-3 text-gray-300 pointer-events-none" />
            <select className="bg-black/60 text-white border border-gray-600 rounded px-8 py-1.5 text-sm appearance-none focus:outline-none focus:border-white">
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
            <span className="absolute right-3 text-xs pointer-events-none text-gray-300">▼</span>
          </div>

          {/* Sign In Button */}
          <Link
            to="/login"
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-1.5 rounded transition shadow-md"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Hero Main Content */}
      <main className="relative z-20 max-w-4xl mx-auto px-6 text-center my-auto flex flex-col items-center gap-4 py-16">
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight leading-tight max-w-3xl drop-shadow-xl">
          Unlimited movies, shows, and more
        </h1>

        <p className="text-xl md:text-2xl font-medium text-gray-200 mt-1">
          Plans start at ₹149. Cancel anytime.
        </p>

        <p className="text-base sm:text-lg text-gray-300 mt-2">
          Ready to watch? Enter your email to start your membership.
        </p>

        {/* Email Signup Form */}
        <form
          onSubmit={handleGetStarted}
          className="flex flex-col sm:flex-row items-center gap-3 mt-4 w-full max-w-2xl"
        >
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-black/60 border border-gray-500/80 text-white text-base px-4 py-3.5 rounded focus:outline-none focus:border-white focus:ring-1 focus:ring-white placeholder-gray-400 transition backdrop-blur-sm"
            required
          />

          <button
            type="submit"
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white text-xl font-bold px-8 py-3.5 rounded flex items-center justify-center gap-2 transition shrink-0 shadow-xl group"
          >
            <span>Try 14 Days for ₹0</span>
            <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <span className="text-xs text-gray-400 mt-1">New members only. Terms apply.</span>
      </main>

      {/* Footer */}
      <footer className="relative z-20 w-full bg-black/90 border-t border-zinc-800 text-gray-400 text-xs sm:text-sm py-10 px-6 md:px-12 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          <p className="hover:underline cursor-pointer">Questions? Call 000-800-919-1694</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-400">
            <a href="#" className="hover:underline">FAQ</a>
            <a href="#" className="hover:underline">Help Centre</a>
            <a href="#" className="hover:underline">Account</a>
            <a href="#" className="hover:underline">Media Centre</a>
            <a href="#" className="hover:underline">Investor Relations</a>
            <a href="#" className="hover:underline">Jobs</a>
            <a href="#" className="hover:underline">Ways to Watch</a>
            <a href="#" className="hover:underline">Terms of Use</a>
            <a href="#" className="hover:underline">Privacy</a>
            <a href="#" className="hover:underline">Cookie Preferences</a>
            <a href="#" className="hover:underline">Corporate Information</a>
            <a href="#" className="hover:underline">Contact Us</a>
            <a href="#" className="hover:underline">Speed Test</a>
            <a href="#" className="hover:underline">Legal Notices</a>
            <a href="#" className="hover:underline">Only on Netflix</a>
          </div>

          <div className="mt-4">
            <select className="bg-black/80 text-gray-300 border border-gray-700 rounded px-6 py-1.5 text-xs">
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <p className="text-gray-500 text-xs mt-2">Netflix India</p>
          <p className="text-gray-600 text-[11px] mt-1">By Bhavya Kumar Darji</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
