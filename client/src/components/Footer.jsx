import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full bg-[#141414] border-t border-zinc-800 text-gray-400 text-sm py-12 px-6 md:px-12 mt-16">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        <p className="text-gray-400">Questions? Contact us.</p>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <a href="#" className="hover:underline">FAQ</a>
          <a href="#" className="hover:underline">Help Center</a>
          <a href="#" className="hover:underline">Account</a>
          <a href="#" className="hover:underline">Media Center</a>
          <a href="#" className="hover:underline">Investor Relations</a>
          <a href="#" className="hover:underline">Jobs</a>
          <a href="#" className="hover:underline">Ways to Watch</a>
          <a href="#" className="hover:underline">Terms of Use</a>
          <a href="#" className="hover:underline">Privacy</a>
          <a href="#" className="hover:underline">Cookie Preferences</a>
          <a href="#" className="hover:underline">Corporate Information</a>
          <a href="#" className="hover:underline">Contact Us</a>
        </div>

        <p className="text-xs text-gray-500 mt-4">
          &copy; {new Date().getFullYear()} Netflix Clone. Built with React, Node.js, Express & MongoDB.
        </p>

        <p className="text-xs text-gray-600">
          By Bhavya Kumar Darji
        </p>
      </div>
    </footer>
  );
};

export default Footer;
