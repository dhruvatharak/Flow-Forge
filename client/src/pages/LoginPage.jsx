import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Workflow, Lock, Mail, ArrowRight, ShieldCheck, UserCheck, User } from 'lucide-react';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, demoLogin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      addToast('Signed in successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err.response?.data?.message || 'Login failed. Please check credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setLoading(true);
    try {
      const u = await demoLogin(role);
      addToast(`Logged in as ${u.name} (${u.role})`, 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast('Demo login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-6">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-3 group">
          <div className="p-3 bg-gradient-to-tr from-brand-600 to-violet-500 rounded-2xl text-white shadow-xl shadow-brand-500/30">
            <Workflow className="w-8 h-8" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-brand-400 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
            FlowForge
          </span>
        </Link>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">Sign in to your account</h2>
        <p className="mt-2 text-xs text-slate-400">Enter credentials or use instant demo persona quick-login below</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800 py-8 px-6 shadow-2xl rounded-3xl sm:px-10">
          {/* Quick Demo Login Pills */}
          <div className="mb-6 pb-6 border-b border-slate-800">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">
              ⚡ Instant Demo Quick-Login
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('Admin')}
                disabled={loading}
                className="flex flex-col items-center p-2.5 bg-slate-800 hover:bg-brand-950 border border-slate-700 hover:border-brand-500 text-white rounded-xl text-xs font-semibold transition-all group"
              >
                <ShieldCheck className="w-4 h-4 text-brand-400 mb-1 group-hover:scale-110 transition-transform" />
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('Manager')}
                disabled={loading}
                className="flex flex-col items-center p-2.5 bg-slate-800 hover:bg-purple-950 border border-slate-700 hover:border-purple-500 text-white rounded-xl text-xs font-semibold transition-all group"
              >
                <UserCheck className="w-4 h-4 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
                Manager
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('Employee')}
                disabled={loading}
                className="flex flex-col items-center p-2.5 bg-slate-800 hover:bg-blue-950 border border-slate-700 hover:border-blue-500 text-white rounded-xl text-xs font-semibold transition-all group"
              >
                <User className="w-4 h-4 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
                Employee
              </button>
            </div>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                  placeholder="admin@flowforge.io"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-400 hover:underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
