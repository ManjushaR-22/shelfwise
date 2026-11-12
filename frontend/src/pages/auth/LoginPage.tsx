/**
 * LoginPage.tsx
 * Authentication page with 1-click Demo Profiles for instant evaluation.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ShieldCheck, UserCheck, Lock, Mail, User as UserIcon, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { login, register, demoAccounts, switchDemoUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@shelfwise.edu');
  const [password, setPassword] = useState('admin123');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password);
        showToast({ type: 'success', title: 'Welcome to ShelfWise!', message: 'Student account registered.' });
      } else {
        await login(email, password);
        showToast({ type: 'success', title: 'Logged in successfully' });
      }
      navigate('/catalog');
    } catch (err: any) {
      showToast({ type: 'error', title: 'Authentication Failed', message: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSelect = (account: any) => {
    switchDemoUser(account);
    showToast({
      type: 'info',
      title: `Logged in as ${account.name}`,
      message: `Active Role: ${account.role.toUpperCase()}`,
    });
    if (account.role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/student/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 mx-auto flex items-center justify-center text-white shadow-xl shadow-blue-500/30">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">ShelfWise</h1>
          <p className="text-xs text-slate-400">Smart Academic Library Management System</p>
        </div>

        {/* 1-Click Demo Profiles (For Reviewers & Evaluators!) */}
        <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span className="flex items-center gap-1.5 text-blue-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant Evaluator Demo Profiles</span>
            </span>
            <span className="text-[10px] text-slate-400">1-Click Sign In</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {demoAccounts.slice(0, 4).map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleDemoSelect(acc)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 transition-all text-left flex items-center gap-2 group"
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0 ${acc.role === 'admin' ? 'bg-indigo-600' : 'bg-blue-600'}`}>
                  {acc.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate group-hover:text-blue-300">{acc.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{acc.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200">
          <div className="flex border-b border-slate-200 mb-6">
            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className={`flex-1 pb-3 text-xs font-bold border-b-2 transition-colors ${
                !isRegister ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className={`flex-1 pb-3 text-xs font-bold border-b-2 transition-colors ${
                isRegister ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-400'
              }`}
            >
              Student Registration
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {isRegister && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <div className="relative flex items-center">
                  <UserIcon className="absolute left-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Lin"
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@shelfwise.edu"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 font-bold text-xs text-white rounded-xl shadow-md shadow-blue-600/30 flex items-center justify-center gap-1.5 transition-all mt-2"
            >
              <span>{isLoading ? 'Processing...' : isRegister ? 'Register Account' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
