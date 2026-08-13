import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('netstream_token') || null);
  const [loading, setLoading] = useState(true);

  // Configure global auth header
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('netstream_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('netstream_token');
    }
  }, [token]);

  // Load existing profile if token exists
  useEffect(() => {
    const loadProfile = async () => {
      if (token) {
        try {
          const res = await axios.get(`${API_BASE_URL}/users/profile`);
          setUser(res.data);
        } catch (err) {
          console.warn('Session expired or backend offline. Using guest session.', err.message);
        }
      }
      setLoading(false);
    };
    loadProfile();
  }, [token]);

  const register = async (name, email, password) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/register`, { name, email, password });
      setUser(res.data);
      setToken(res.data.token);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed. Please try again.',
      };
    }
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/login`, { email, password });
      setUser(res.data);
      setToken(res.data.token);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check credentials.',
      };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('netstream_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
