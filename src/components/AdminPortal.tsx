/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Task, UserRole } from '../types';
import { 
  UserPlus, 
  Users, 
  Activity, 
  CheckCircle, 
  Mail, 
  ShieldAlert, 
  Trash2,
  Lock,
  Plus
} from 'lucide-react';
import { generateId } from '../store';

interface AdminPortalProps {
  users: User[];
  tasks: Task[];
  onCreateUser: (newUser: User) => void;
  onDeleteUser: (userId: string) => void;
}

export default function AdminPortal({ users, tasks, onCreateUser, onDeleteUser }: AdminPortalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('Action User');
  const [password, setPassword] = useState(''); // Simulated authentication field
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Stats
  const getUserStats = (userId: string) => {
    const assignedTasks = tasks.filter(t => t.assignedToId === userId);
    return {
      total: assignedTasks.length,
      pending: assignedTasks.filter(t => t.status === 'Pending').length,
      inProgress: assignedTasks.filter(t => t.status === 'In Progress').length,
      completed: assignedTasks.filter(t => t.status === 'Completed').length,
    };
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!email.trim() || !name.trim()) {
      setErrorMsg('Name and email are required.');
      return;
    }

    if (users.some(u => u.email.toLowerCase() === email.trim().toLowerCase())) {
      setErrorMsg('A user account with this email address already exists.');
      return;
    }

    const newUser: User = {
      id: generateId('usr-action'),
      email: email.trim().toLowerCase(),
      name: name.trim(),
      role,
      createdAt: new Date().toISOString()
    };

    onCreateUser(newUser);

    setSuccessMsg(`Successfully registered ${name} as a new ${role}!`);
    setEmail('');
    setName('');
    setPassword('');
    setRole('Action User');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Account Registration Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
          <UserPlus className="text-amber-600" size={18} />
          <h2 className="font-display font-bold text-sm text-slate-800">
            Provision New User Account
          </h2>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          Create administrative or operational accounts below. Provisioned accounts immediately appear in delegation lists.
        </p>

        {successMsg && (
          <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 p-3 rounded-lg text-xs font-semibold">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 text-red-800 border border-red-200 p-3 rounded-lg text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">Full Name</label>
            <input
              type="text"
              id="admin-form-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Michael Green (Facilities Coordinator)"
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-2.5 text-slate-400 shrink-0" size={12} />
              <input
                type="email"
                id="admin-form-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="michael.green@trackerone.com"
                className="w-full text-xs pl-8 pr-2 py-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">Temporary Security Password</label>
            <div className="relative">
              <Lock className="absolute left-2.5 top-2.5 text-slate-400 shrink-0" size={12} />
              <input
                type="password"
                id="admin-form-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full text-xs pl-8 pr-2 py-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">Operational Role Authorization</label>
            <select
              id="admin-form-role"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
            >
              <option value="Action User">Action User (Dispatcher Staff / Operator)</option>
              <option value="Desk User">Desk User (Operational Coordinator / Lead)</option>
              <option value="Admin">System Administrator</option>
            </select>
          </div>

          <button
            type="submit"
            id="admin-btn-register"
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-4 rounded-lg cursor-pointer transition shadow-sm flex items-center justify-center space-x-1"
          >
            <Plus size={14} />
            <span>Provision Profile</span>
          </button>
        </form>
      </div>

      {/* Directory and Performance Overview */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Users className="text-slate-700" size={18} />
            <h2 className="font-display font-bold text-sm text-slate-800">
              Active User Directory & Workload
            </h2>
          </div>
          <span className="text-[10px] uppercase font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded">
            {users.length} registered profiles
          </span>
        </div>

        {/* Directory Grid */}
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {users.map((profile) => {
            const stats = getUserStats(profile.id);
            const isAdminAcct = profile.role === 'Admin';
            const isDeskAcct = profile.role === 'Desk User';

            return (
              <div 
                key={profile.id}
                className="border border-slate-100 rounded-lg p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-50 transition"
              >
                {/* Account Details */}
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-slate-800 text-xs">{profile.name}</span>
                    <span className={`text-[9px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded uppercase ${
                      isAdminAcct 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : isDeskAcct 
                          ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {profile.role}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    ID: {profile.id} • Email: {profile.email}
                  </div>
                </div>

                {/* Performance & Workload Stats */}
                {!isAdminAcct && !isDeskAcct ? (
                  <div className="flex items-center space-x-3 text-[10px]">
                    <div className="text-center bg-slate-100 px-2.5 py-1 rounded border border-slate-250">
                      <p className="font-mono font-bold text-slate-700 leading-none">{stats.total}</p>
                      <p className="text-[8px] text-slate-450 uppercase tracking-widest mt-0.5">Total</p>
                    </div>
                    <div className="text-center bg-blue-50 px-2.5 py-1 rounded border border-blue-200">
                      <p className="font-mono font-bold text-blue-600 leading-none">{stats.inProgress}</p>
                      <p className="text-[8px] text-blue-450 uppercase tracking-widest mt-0.5">Doing</p>
                    </div>
                    <div className="text-center bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                      <p className="font-mono font-bold text-emerald-600 leading-none">{stats.completed}</p>
                      <p className="text-[8px] text-emerald-450 uppercase tracking-widest mt-0.5">Done</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400 italic">
                    {profile.role === 'Admin' ? 'Management Rights Only' : 'Central Dispatch Operator'}
                  </div>
                )}

                {/* Delete Operation */}
                <div>
                  {profile.id !== 'usr-admin-1' && profile.id !== 'usr-desk-1' ? (
                    <button
                      id={`btn-delete-profile-${profile.id}`}
                      onClick={() => onDeleteUser(profile.id)}
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                      title="Decommission Profile"
                    >
                      <Trash2 size={13} />
                    </button>
                  ) : (
                    <span className="text-[9px] text-slate-350 italic pr-2 select-none">Protected</span>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
