import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between items-center p-6 relative">
      <header className="w-full max-w-6xl flex justify-between items-center py-4">
        <h1 className="text-red-600 font-extrabold text-3xl md:text-4xl tracking-wider">NETFLIX</h1>
        <Link 
          to="/login" 
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded text-sm font-semibold transition"
        >
          Sign In
        </Link>
      </header>

      <main className="max-w-3xl text-center my-auto flex flex-col items-center gap-6">
        <h2 className="text-4xl md:text-6xl font-black leading-tight">
          Unlimited movies, TV shows, and more.
        </h2>
        <p className="text-xl md:text-2xl font-medium text-gray-300">
          Watch anywhere. Cancel anytime.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full justify-center">
          <Link
            to="/register"
            className="bg-red-600 hover:bg-red-700 text-white text-lg font-bold px-8 py-3 rounded transition text-center"
          >
            Get Started &gt;
          </Link>
        </div>
      </main>

      <footer className="text-gray-500 text-sm py-4">
        &copy; {new Date().getFullYear()} Netflix Clone. Educational MERN Project.
      </footer>
    </div>
  );
};

export default Landing;
