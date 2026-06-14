/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, Task } from '../types';
import { 
  Shield, 
  User as UserIcon, 
  HelpCircle, 
  Calendar, 
  LogOut, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ArrowUpRight,
  RefreshCw,
  UserPlus
} from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  users: User[];
  tasks: Task[];
  onSwitchUser: (user: User) => void;
  onLogout: () => void;
}

export default function Header({ currentUser, users, tasks, onSwitchUser, onLogout }: HeaderProps) {
  // Compute basic stats
  const pendingCount = tasks.filter(t => t.status === 'Pending').length;
  const progressCount = tasks.filter(t => t.status === 'In Progress').length;
  const clarificationCount = tasks.filter(t => t.status === 'Clarification Requested').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;

  return (
    <header className="bg-slate-900 text-white shadow-md border-b border-slate-800">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white h-9 w-9 rounded-lg flex items-center justify-center font-display font-bold text-lg shadow-inner ring-1 ring-white/20">
            T1
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-tight leading-none text-white">
              Tracker<span className="text-blue-400">One</span>
            </h1>
            <p className="text-[10px] font-mono tracking-widest text-slate-400 uppercase mt-0.5">
              Event Tracking & Task Assignment
            </p>
          </div>
        </div>

        {/* Identity Selector & Account Action */}
        <div className="flex items-center flex-wrap gap-3">
          {/* Quick-Role Client Switcher */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-lg p-1 px-2 flex items-center space-x-2 text-xs">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-medium">
              Act As:
            </span>
            <div className="flex space-x-1">
              {users.map((u) => {
                const isActive = currentUser?.id === u.id;
                let bgClass = "bg-transparent text-slate-300 hover:text-white hover:bg-slate-700/55";
                if (isActive) {
                  if (u.role === 'Admin') bgClass = "bg-amber-600 text-white font-medium";
                  else if (u.role === 'Desk User') bgClass = "bg-blue-600 text-white font-medium";
                  else bgClass = "bg-emerald-600 text-white font-medium";
                }

                return (
                  <button
                    key={u.id}
                    id={`btn-act-as-${u.id}`}
                    onClick={() => onSwitchUser(u)}
                    className={`px-2 py-1 rounded transition text-[11px] cursor-pointer ${bgClass}`}
                    title={`${u.name} (${u.role})`}
                  >
                    {u.role === 'Admin' ? 'Admin' : u.role === 'Desk User' ? 'Desk' : u.name.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Logged in Badge */}
          {currentUser && (
            <div className="flex items-center space-x-2 bg-slate-800/40 border border-slate-700/30 py-1 px-3 rounded-lg">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></div>
              <div className="text-right">
                <p className="text-xs font-semibold leading-none">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 leading-none">{currentUser.role}</p>
              </div>
              <button
                id="btn-header-logout"
                onClick={onLogout}
                className="ml-2 text-slate-400 hover:text-red-400 p-1 rounded hover:bg-slate-700/40 transition cursor-pointer"
                title="Log Out"
              >
                <LogOut size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Primary Ribbon - Operational Counts overview */}
      <div className="bg-slate-950 border-t border-slate-900/60 py-2.5 px-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
              System Wide Operations:
            </span>
            <div className="flex items-center space-x-1.5">
              <Clock size={12} className="text-slate-400" />
              <span>Pending:</span>
              <span className="font-mono font-bold text-slate-100 bg-slate-800 px-1.5 py-0.5 rounded">
                {pendingCount}
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <RefreshCw size={12} className="text-blue-400" />
              <span>In Progress:</span>
              <span className="font-mono font-bold text-blue-100 bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-950">
                {progressCount}
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <HelpCircle size={12} className="text-amber-400" />
              <span>Clarification Pending:</span>
              <span className="font-mono font-bold text-amber-100 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-950">
                {clarificationCount}
              </span>
            </div>
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 size={12} className="text-emerald-400" />
              <span>Completed:</span>
              <span className="font-mono font-bold text-emerald-100 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-950">
                {completedCount}
              </span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 font-mono text-[10px] text-slate-400 select-none">
            <Calendar size={11} />
            <span>June 13, 2026</span>
          </div>
        </div>
      </div>
    </header>
  );
}
