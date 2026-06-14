/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, User, TaskPriority, TaskStatus } from '../types';
import { 
  Search, 
  Filter, 
  Plus, 
  HelpCircle, 
  Clock, 
  RefreshCw, 
  CheckCircle2, 
  User as UserIcon, 
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  Calendar,
  AlertTriangle,
  FolderLock
} from 'lucide-react';

interface DeskPortalProps {
  tasks: Task[];
  users: User[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  onOpenCreateModal: () => void;
}

export default function DeskPortal({ tasks, users, selectedTaskId, onSelectTask, onOpenCreateModal }: DeskPortalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'all' | 'grouped'>('all');

  const actionUsers = users.filter(u => u.role === 'Action User');

  // Filter Tasks list
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === 'All' || task.assignedToId === assigneeFilter;
    const matchesStatus = statusFilter === 'All' || task.status === statusFilter;

    return matchesSearch && matchesPriority && matchesAssignee && matchesStatus;
  });

  // KPI Calculations
  const totalCount = tasks.length;
  const pendingCount = tasks.filter(t => t.status === 'Pending').length;
  const progressCount = tasks.filter(t => t.status === 'In Progress').length;
  const clarificationCount = tasks.filter(t => t.status === 'Clarification Requested').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;

  // Render priority bullet styles
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-550 border-red-500 text-red-750 font-bold';
      case 'High': return 'bg-orange-500 border-orange-400 text-orange-750';
      case 'Medium': return 'bg-blue-500 border-blue-400 text-blue-750';
      case 'Low': return 'bg-slate-500 border-slate-400 text-slate-750';
    }
  };

  const getPriorityBadgeClass = (priority: TaskPriority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-50 text-red-700 border-red-200';
      case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Low': return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  // Render priority status styles
  const getStatusBadgeStyle = (status: TaskStatus) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-800 border bg-emerald-100/50';
      case 'Clarification Requested': return 'bg-amber-50 text-amber-800 border bg-amber-100/50';
      case 'In Progress': return 'bg-blue-50 text-blue-800 border bg-blue-100/50';
      case 'Pending': return 'bg-slate-100 text-slate-700 border bg-slate-200/50';
    }
  };

  return (
    <div className="space-y-6">

      {/* KPI Overviews Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-semibold">Total Assigned</span>
            <FolderLock className="text-slate-400" size={14} />
          </div>
          <div className="mt-2.5">
            <h4 className="text-2xl font-display font-medium text-slate-800 tracking-tight leading-none">
              {totalCount}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">Global operations</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-semibold">Pending Assignment</span>
            <Clock className="text-slate-400" size={14} />
          </div>
          <div className="mt-2.5">
            <h4 className="text-2xl font-display font-medium text-slate-700 tracking-tight leading-none">
              {pendingCount}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">Requires acceptance</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-semibold">In Progress</span>
            <RefreshCw className="text-blue-500 animate-spin-slow" size={14} />
          </div>
          <div className="mt-2.5">
            <h4 className="text-2xl font-display font-medium text-blue-600 tracking-tight leading-none">
              {progressCount}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">Active site operations</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between ring-1 ring-amber-500/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-amber-600 uppercase font-bold">Clarification Alerts</span>
            <HelpCircle className="text-amber-500 animate-bounce-slow" size={14} />
          </div>
          <div className="mt-2.5">
            <h4 className="text-2xl font-display font-medium text-amber-600 tracking-tight leading-none">
              {clarificationCount}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">Requires desk response</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col justify-between text-white col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-semibold">Completion</span>
            <CheckCircle2 className="text-emerald-400" size={14} />
          </div>
          <div className="mt-2.5">
            <h4 className="text-2xl font-display font-medium text-emerald-400 tracking-tight leading-none">
              {totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}%` : '0%'}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1">All-time success rate</p>
          </div>
        </div>
      </div>

      {/* Desk control headers */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg self-start">
          <button
            id="btn-view-mode-all"
            onClick={() => setViewMode('all')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition ${viewMode === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            All Operational Records
          </button>
          <button
            id="btn-view-mode-grouped"
            onClick={() => setViewMode('grouped')}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer transition ${viewMode === 'grouped' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Grouped by Action Staff
          </button>
        </div>

        {/* Action Button */}
        <button
          id="btn-open-create-task"
          onClick={onOpenCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2 shadow-xs cursor-pointer transition self-stretch md:self-auto"
        >
          <Plus size={14} />
          <span>Dispatch Operational Task</span>
        </button>

      </div>

      {/* FILTER PANEL (Only shown in 'all' viewMode) */}
      {viewMode === 'all' && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 text-slate-400 shrink-0" size={13} />
            <input
              type="text"
              id="desk-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reference, title or keyword..."
              className="w-full text-xs pl-8 pr-2 py-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium"
            />
          </div>

          {/* Priority filter */}
          <div>
            <select
              id="desk-priority-filter"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical Priority</option>
              <option value="High">High Priority</option>
              <option value="Medium font-medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          {/* Operator Filter */}
          <div>
            <select
              id="desk-assignee-filter"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="All">All Field Operators</option>
              {actionUsers.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              id="desk-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="All">All Operations Statuses</option>
              <option value="Pending">Pending Assignment</option>
              <option value="In Progress">In Progress</option>
              <option value="Clarification Requested">Clarification Requested</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

        </div>
      )}

      {/* MAIN VIEWPORT */}
      {viewMode === 'all' ? (
        
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden text-xs">
          {/* Table Directory */}
          {filteredTasks.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <SlidersHorizontal className="mx-auto text-slate-300" size={30} />
              <p className="text-slate-500 font-medium">No operational tasks match your filters.</p>
              <p className="text-slate-400 text-xs">Adjust search parameters or create a new task.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-55 border-b border-slate-200 text-slate-450 uppercase font-mono font-bold tracking-wider text-[10px]">
                    <th className="py-3 px-4">Task No.</th>
                    <th className="py-3 px-4">Objective Title</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Assignee</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Dispatched Due</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map((t) => {
                    const isSelected = selectedTaskId === t.id;
                    return (
                      <tr
                        key={t.id}
                        id={`tr-task-${t.id}`}
                        onClick={() => onSelectTask(t.id)}
                        className={`hover:bg-slate-50/70 transition cursor-pointer ${isSelected ? 'bg-slate-100/70 hover:bg-slate-100/70 font-semibold' : ''}`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                          {t.referenceNumber}
                        </td>
                        <td className="py-3.5 px-4 font-sans max-w-xs truncate">
                          <p className="text-slate-800 font-semibold truncate">{t.title}</p>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5">{t.description}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-medium ${getPriorityBadgeClass(t.priority)}`}>
                            {t.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                          {t.assignedToName ? (
                            <span className="inline-flex items-center">
                              <UserIcon size={12} className="mr-1 text-slate-400" />
                              {t.assignedToName.split(' ')[0]}
                            </span>
                          ) : (
                            <span className="italic text-slate-400">Unassigned Pool</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-mono">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-semibold ${getStatusBadgeStyle(t.status)}`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 font-mono whitespace-nowrap">
                          {t.dueDate ? (
                            <span className="inline-flex items-center">
                              <Calendar size={11} className="mr-1 text-slate-400" />
                              {new Date(t.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          ) : (
                            <span className="text-slate-350 italic">-</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            id={`btn-open-detail-${t.id}`}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-1 px-2.5 rounded border border-slate-200 flex items-center space-x-1 transition"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectTask(t.id);
                            }}
                          >
                            <span>Inspect</span>
                            <ArrowRight size={11} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      ) : (

        // GROUPED VIEW
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          
          {/* Loop over active action users */}
          {actionUsers.map((staff) => {
            const staffTasks = tasks.filter(t => t.assignedToId === staff.id);
            return (
              <div key={staff.id} className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-xs space-y-3">
                
                {/* Staff Info Card */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center space-x-2">
                    <div className="h-7 w-7 rounded-full bg-slate-150 flex items-center justify-center text-slate-700 font-sans font-bold">
                      {staff.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 text-[12px]">{staff.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono italic">Staff ID: {staff.id.substr(4, 5)}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                    {staffTasks.length} tasks
                  </span>
                </div>

                {/* Assigned tasks sublist */}
                {staffTasks.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 italic text-xs">
                    No active tasks delegated to this staff member.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {staffTasks.map((st) => (
                      <div
                        key={st.id}
                        onClick={() => onSelectTask(st.id)}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition ${selectedTaskId === st.id ? 'bg-slate-100 border-slate-350 shadow-inner font-semibold' : 'bg-slate-50 hover:bg-slate-100 border-slate-100'}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-slate-800 tracking-tight text-[11px]">{st.referenceNumber}</span>
                          <span className={`text-[8px] font-mono uppercase tracking-wider px-1.5 rounded-full leading-none py-0.2 select-none ${getStatusBadgeStyle(st.status)}`}>
                            {st.status}
                          </span>
                        </div>
                        <h5 className="font-medium text-slate-800 mt-1 truncate">{st.title}</h5>
                        
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                          <span className={`px-1.5 rounded text-[8px] font-bold border ${getPriorityBadgeClass(st.priority)}`}>
                            {st.priority}
                          </span>
                          {st.dueDate && (
                            <span>Due: {new Date(st.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            );
          })}

          {/* Unassigned Tasks Column */}
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-4.5 bg-slate-50/20 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center space-x-2">
                <SlidersHorizontal className="text-slate-400" size={14} />
                <h4 className="font-semibold text-slate-800 text-[12px]">Unassigned Pool</h4>
              </div>
              <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                {tasks.filter(t => !t.assignedToId).length} tasks
              </span>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {tasks.filter(t => !t.assignedToId).map((unassigned) => (
                <div
                  key={unassigned.id}
                  onClick={() => onSelectTask(unassigned.id)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition ${selectedTaskId === unassigned.id ? 'bg-slate-100 border-slate-350 font-semibold' : 'bg-white hover:bg-slate-50 border-slate-200'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-800 text-[11px]">{unassigned.referenceNumber}</span>
                    <span className="text-[8px] bg-slate-100 text-slate-600 border px-1.5 rounded-full font-bold">Unassigned</span>
                  </div>
                  <h5 className="font-medium text-slate-800 mt-1 truncate">{unassigned.title}</h5>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                    <span className={`px-1.5 rounded text-[8px] font-bold border ${getPriorityBadgeClass(unassigned.priority)}`}>
                      {unassigned.priority}
                    </span>
                    {unassigned.dueDate && (
                      <span>Due: {new Date(unassigned.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                    )}
                  </div>
                </div>
              ))}
              {tasks.filter(t => !t.assignedToId).length === 0 && (
                <div className="py-8 text-center text-slate-400 italic text-xs">
                  All tasks have active delegation roles.
                </div>
              )}
            </div>
          </div>

        </div>

      )}

    </div>
  );
}
