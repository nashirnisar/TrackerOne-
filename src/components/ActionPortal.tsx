/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, User, TaskPriority, TaskStatus } from '../types';
import { 
  Inbox, 
  Layers, 
  CheckSquare, 
  Search, 
  CornerDownRight, 
  Calendar,
  AlertTriangle,
  User as UserIcon,
  ArrowRight
} from 'lucide-react';

interface ActionPortalProps {
  tasks: Task[];
  currentUser: User | null;
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
}

export default function ActionPortal({ tasks, currentUser, selectedTaskId, onSelectTask }: ActionPortalProps) {
  const [activeTab, setActiveTab] = useState<'inbox' | 'unassigned' | 'completed'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) return null;

  // Segment tasks based on the tab
  const getTabTasks = () => {
    switch (activeTab) {
      case 'inbox':
        // Assigned to user and NOT completed
        return tasks.filter(t => t.assignedToId === currentUser.id && t.status !== 'Completed');
      case 'unassigned':
        // Not assigned to anyone
        return tasks.filter(t => t.assignedToId === null);
      case 'completed':
        // Assigned to user and Completed
        return tasks.filter(t => t.assignedToId === currentUser.id && t.status === 'Completed');
    }
  };

  // Filter based on search query
  const filteredTasks = getTabTasks().filter(t => {
    const query = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(query) ||
      t.referenceNumber.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query)
    );
  });

  const getPriorityBadgeClass = (priority: TaskPriority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-50 text-red-700 border-red-200';
      case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Low': return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadgeStyle = (status: TaskStatus) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Clarification Requested': return 'bg-amber-50 text-amber-805 border-amber-205';
      case 'In Progress': return 'bg-blue-50 text-blue-805 border-blue-205';
      case 'Pending': return 'bg-slate-100 text-slate-705 border-slate-205';
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Tab controls */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        
        {/* Workspace Segment Tabs */}
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg self-start">
          <button
            id="btn-tab-inbox"
            onClick={() => setActiveTab('inbox')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition flex items-center space-x-1.5 ${activeTab === 'inbox' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Inbox size={13} />
            <span>My Active Inbox</span>
            <span className="bg-slate-200 text-slate-700 font-mono text-[9px] px-1.5 rounded-full font-bold">
              {tasks.filter(t => t.assignedToId === currentUser.id && t.status !== 'Completed').length}
            </span>
          </button>

          <button
            id="btn-tab-unassigned"
            onClick={() => setActiveTab('unassigned')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition flex items-center space-x-1.5 ${activeTab === 'unassigned' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Layers size={13} />
            <span>Unassigned Pools</span>
            <span className="bg-slate-250 text-slate-600 font-mono text-[9px] px-1.5 rounded-full font-bold">
              {tasks.filter(t => t.assignedToId === null).length}
            </span>
          </button>

          <button
            id="btn-tab-completed"
            onClick={() => setActiveTab('completed')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition flex items-center space-x-1.5 ${activeTab === 'completed' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <CheckSquare size={13} />
            <span>Completed Log</span>
            <span className="bg-slate-200 text-slate-700 font-mono text-[9px] px-1.5 rounded-full font-semibold">
              {tasks.filter(t => t.assignedToId === currentUser.id && t.status === 'Completed').length}
            </span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-2.5 top-2.5 text-slate-400 shrink-0" size={13} />
          <input
            type="text"
            id="action-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search my desk..."
            className="w-full text-xs pl-8 pr-2 py-1.5 border border-slate-200 rounded-md bg-white text-slate-850 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

      </div>

      {/* Task List Grid */}
      <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
        {filteredTasks.length === 0 ? (
          <div className="bg-white border border-slate-200 p-12 text-center rounded-xl space-y-2 text-xs">
            <Inbox className="mx-auto text-slate-300" size={28} />
            <p className="text-slate-500 font-medium">Your active inbox is entirely clear!</p>
            <p className="text-slate-400 text-xs">When new operational directives are assigned to you, they will appear right here.</p>
          </div>
        ) : (
          filteredTasks.map((t) => {
            const isSelected = selectedTaskId === t.id;
            return (
              <div
                key={t.id}
                id={`card-task-${t.id}`}
                onClick={() => onSelectTask(t.id)}
                className={`border text-left p-4 rounded-xl cursor-pointer transition flex items-start justify-between gap-4 ${
                  isSelected 
                    ? 'bg-slate-100 border-slate-350 shadow-sm' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-slate-805 text-xs">
                      {t.referenceNumber}
                    </span>
                    <span className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.2 rounded-full border ${getStatusBadgeStyle(t.status)}`}>
                      {t.status}
                    </span>
                    {t.forwardedByName && (
                      <span className="text-[10px] text-slate-400 inline-flex items-center">
                        <CornerDownRight size={10} className="mr-0.5 shrink-0" />
                        From: {t.forwardedByName.split(' ')[0]}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display font-medium text-sm text-slate-900 leading-tight">
                      {t.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {t.description}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4 text-[11px] text-slate-400 font-sans">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${getPriorityBadgeClass(t.priority)}`}>
                      {t.priority}
                    </span>
                    <span>Created by: {t.creatorName.split(' ')[0]}</span>
                    {t.dueDate && (
                      <span className="inline-flex items-center font-mono">
                        <Calendar size={11} className="mr-1 text-slate-400" />
                        Due: {new Date(t.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between h-full space-y-4">
                  <button
                    id={`btn-inspect-action-${t.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTask(t.id);
                    }}
                    className="p-1 px-2.5 rounded bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-650 transition cursor-pointer text-xs flex items-center space-x-1"
                  >
                    <span>Inspect</span>
                    <ArrowRight size={11} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
