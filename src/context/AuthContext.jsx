// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect } from 'react';
import { login, logout, refreshToken, getProfile } from '../services/auth';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          setLoading(false);
          return;
        }
        
        // Check token expiration
        const tokenExp = localStorage.getItem('tokenExpiration');
        if (tokenExp && new Date(tokenExp) < new Date()) {
          // Token expired, try refresh
          await handleRefreshToken();
        } else {
          // Token valid, get user profile
          const userProfile = await getProfile();
          setUser(userProfile);
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('tokenExpiration');
      } finally {
        setLoading(false);
      }
    };
    
    initAuth();
  }, []);
  
  const handleLogin = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await login(credentials);
      
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // Set token expiration (1 hour from now)
      const expiration = new Date();
      expiration.setHours(expiration.getHours() + 1);
      localStorage.setItem('tokenExpiration', expiration.toISOString());
      
      setUser(response.user);
      return response.user;
    } catch (err) {
      setError(err.message || 'Authentication failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };
  
  const handleLogout = async () => {
    try {
      setLoading(true);
      
      const refreshTokenValue = localStorage.getItem('refreshToken');
      if (refreshTokenValue) {
        await logout(refreshTokenValue);
      }
      
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenExpiration');
      
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRefreshToken = async () => {
    try {
      const refreshTokenValue = localStorage.getItem('refreshToken');
      if (!refreshTokenValue) {
        throw new Error('No refresh token available');
      }
      
      const response = await refreshToken(refreshTokenValue);
      
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // Set token expiration (1 hour from now)
      const expiration = new Date();
      expiration.setHours(expiration.getHours() + 1);
      localStorage.setItem('tokenExpiration', expiration.toISOString());
      
      const userProfile = await getProfile();
      setUser(userProfile);
      
      return true;
    } catch (err) {
      console.error('Token refresh error:', err);
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenExpiration');
      setUser(null);
      
      return false;
    }
  };
  
  const value = {
    user,
    loading,
    error,
    login: handleLogin,
    logout: handleLogout,
    refreshToken: handleRefreshToken,
    isAuthenticated: !!user
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};