import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldCheck, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col justify-between pt-24 px-4 md:px-8">
      <Navbar />

      <main className="max-w-3xl mx-auto w-full flex-grow">
        <h1 className="text-3xl font-extrabold mb-8 border-b border-zinc-800 pb-4">Account Settings</h1>

        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 md:p-8 flex flex-col gap-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded bg-red-600 flex items-center justify-center text-white text-2xl font-bold">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'N'}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user?.name || 'Netflix Member'}</h2>
              <p className="text-gray-400 text-sm">{user?.email || 'user@netflix.com'}</p>
            </div>
          </div>

          <hr className="border-zinc-800" />

          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <span className="text-gray-300">Email Address</span>
              </div>
              <span className="font-semibold">{user?.email || 'user@netflix.com'}</span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <span className="text-gray-300">Membership Plan</span>
              </div>
              <span className="bg-red-600/20 text-red-400 border border-red-800 px-3 py-1 rounded text-xs font-bold uppercase">
                Premium Ultra HD
              </span>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded font-bold transition shadow"
            >
              <LogOut className="w-5 h-5" /> Sign Out of All Devices
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Profile;
