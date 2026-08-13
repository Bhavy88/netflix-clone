import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';
import NetflixLogo from '../components/NetflixLogo';

const Register = () => {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const res = await register(name, email, password);
    setLoading(false);

    if (res.success) {
      navigate('/home');
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-black/90 text-white flex flex-col justify-between p-6">
      <header className="w-full max-w-6xl mx-auto py-4">
        <Link to="/" className="inline-block">
          <NetflixLogo className="h-8 md:h-11" />
        </Link>
      </header>

      <main className="w-full max-w-md mx-auto bg-black/75 border border-zinc-800 p-8 rounded-md shadow-2xl">
        <h2 className="text-3xl font-bold mb-6">Create Account</h2>

        {errorMessage && <ErrorMessage message={errorMessage} />}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-800 text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-red-600"
            required
          />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-800 text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-red-600"
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-800 text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-red-600"
            required
            minLength={6}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 font-bold py-3 rounded mt-2 transition disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-gray-400 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-white hover:underline font-semibold">
            Sign in now.
          </Link>
        </div>
      </main>

      <footer className="text-gray-500 text-sm text-center py-4">
        &copy; {new Date().getFullYear()} Netflix Clone.
      </footer>
    </div>
  );
};

export default Register;
