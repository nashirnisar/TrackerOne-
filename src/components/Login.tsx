/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { Mail, Lock, ShieldAlert, ArrowRight, Clipboard, HelpCircle } from 'lucide-react';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
}

export default function Login({ users, onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // Simulated password
  const [errorMsg, setErrorMsg] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Please specify your registered email address.');
      return;
    }

    const matchedUser = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!matchedUser) {
      setErrorMsg('Unauthorized account. Please verify with system administration.');
      return;
    }

    // Success login
    onLogin(matchedUser);
  };

  const handleQuickLogin = (user: User) => {
    onLogin(user);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 text-xs select-none">
      
      {/* Brand Box */}
      <div className="max-w-md w-full space-y-6 bg-slate-950 border border-slate-800 p-8 rounded-2xl shadow-xl">
        
        <div className="text-center space-y-2">
          <div className="mx-auto bg-blue-600 h-11 w-11 rounded-xl flex items-center justify-center font-display font-black text-2xl text-white shadow-lg ring-1 ring-white/10">
            T1
          </div>
          <div>
            <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
              Tracker<span className="text-blue-400">One</span>
            </h1>
            <p className="text-[10px] font-mono tracking-widest text-slate-400 uppercase mt-0.5">
              Event Tracking & Task Assignment
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-950/40 border border-red-900/60 text-red-400 p-3 rounded-lg flex items-center space-x-2 text-xs">
            <ShieldAlert size={14} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Traditional Form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-3">
            <div>
              <label htmlFor="email-address" className="block text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Authorized Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-500" size={13} />
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-205 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-600 font-medium"
                  placeholder="e.g. coordinator@trackerone.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Security Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-500" size={13} />
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-205 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 placeholder-slate-600 font-medium"
                  placeholder="•••••••• (Any password accepted for testing)"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            id="login-btn-submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center space-x-2 cursor-pointer transition shadow"
          >
            <span>Enter Operations desk</span>
            <ArrowRight size={14} />
          </button>
        </form>

        {/* Playground Switcher inside Auth card */}
        <div className="border-t border-slate-900/60 pt-5 space-y-3">
          <div className="flex items-center space-x-1.5 text-slate-450 font-medium text-[11px] justify-center">
            <HelpCircle size={12} className="text-slate-500" />
            <span>Role Playground Mode: Login Instantly</span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {users.map((u) => {
              let badgeColor = "bg-slate-900 hover:bg-slate-850 text-slate-350 border-slate-800/80";
              if (u.role === 'Admin') badgeColor = "bg-amber-950/20 hover:bg-slate-900 text-amber-400 border-amber-950/60";
              else if (u.role === 'Desk User') badgeColor = "bg-blue-950/20 hover:bg-slate-900 text-blue-400 border-blue-950/60";

              return (
                <button
                  key={u.id}
                  id={`btn-quick-login-${u.id}`}
                  type="button"
                  onClick={() => handleQuickLogin(u)}
                  className={`w-full text-left p-2 rounded-lg border text-[11px] transition flex items-center justify-between cursor-pointer ${badgeColor}`}
                >
                  <div>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-[9px] text-slate-500 font-mono mt-0.5">{u.email}</p>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded-full uppercase bg-slate-950 text-slate-400 font-bold">
                    {u.role === 'Desk User' ? 'Desk' : u.role}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
