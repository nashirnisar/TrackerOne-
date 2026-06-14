/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Task, TaskPriority } from '../types';
import { X, Calendar, Clipboard, AlertTriangle } from 'lucide-react';
import { generateId } from '../store';

interface CreateTaskModalProps {
  users: User[];
  onClose: () => void;
  onCreateTask: (task: Task) => void;
  nextReferenceNumber: string;
  currentUser: User | null;
}

export default function CreateTaskModal({ users, onClose, onCreateTask, nextReferenceNumber, currentUser }: CreateTaskModalProps) {
  const [referenceNumber, setReferenceNumber] = useState(nextReferenceNumber);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [referenceInfo, setReferenceInfo] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [assignedToId, setAssignedToId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const actionUsers = users.filter(u => u.role === 'Action User');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim() || !description.trim()) {
      setErrorMsg('Task Title and Detailed Description are required.');
      return;
    }

    if (!referenceNumber.trim()) {
      setErrorMsg('A Reference / Task number is required.');
      return;
    }

    const assignedUser = actionUsers.find(u => u.id === assignedToId);

    const newTask: Task = {
      id: generateId('task'),
      referenceNumber: referenceNumber.trim().toUpperCase(),
      title: title.trim(),
      description: description.trim(),
      referenceInfo: referenceInfo.trim() || undefined,
      priority,
      status: 'Pending',
      dateCreated: new Date().toISOString(),
      dateAssigned: assignedUser ? new Date().toISOString() : undefined,
      dueDate: dueDate || undefined,
      creatorId: currentUser?.id || 'usr-desk-1',
      creatorName: currentUser?.name || 'Operational Coordinator',
      assignedToId: assignedUser ? assignedUser.id : null,
      assignedToName: assignedUser ? assignedUser.name : null,
      timeline: [
        {
          id: generateId('evt'),
          type: 'created',
          timestamp: new Date().toISOString(),
          performerId: currentUser?.id || 'usr-desk-1',
          performerName: currentUser?.name || 'Operational Coordinator',
          performerRole: currentUser?.role || 'Desk User',
          description: `Task created under reference number ${referenceNumber.trim().toUpperCase()}`
        }
      ]
    };

    // If assigned right away, add an assignment log
    if (assignedUser) {
      newTask.timeline.push({
        id: generateId('evt'),
        type: 'reassigned',
        timestamp: new Date().toISOString(),
        performerId: currentUser?.id || 'usr-desk-1',
        performerName: currentUser?.name || 'Operational Coordinator',
        performerRole: currentUser?.role || 'Desk User',
        description: `Directly delegated to ${assignedUser.name}`
      });
    }

    onCreateTask(newTask);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clipboard className="text-blue-600" size={18} />
            <h3 className="text-base font-display font-bold text-slate-800">
              Create New Operational Task
            </h3>
          </div>
          <button
            id="btn-close-modal"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-center space-x-2">
              <AlertTriangle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Reference # and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
                Task Reference Code *
              </label>
              <input
                type="text"
                id="input-task-ref"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="e.g. OP-1008"
                className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono uppercase font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
                Task Priority
              </label>
              <select
                id="select-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium"
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
                <option value="Critical">Critical Priority</option>
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
              Task Title *
            </label>
            <input
              type="text"
              id="input-task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Provide a concise operational objective..."
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 font-medium"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
              Detailed Description *
            </label>
            <textarea
              id="textarea-task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide step-by-step instructions or operational requirements..."
              rows={4}
              className="w-full text-xs p-2.5 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 leading-relaxed font-sans"
              required
            />
          </div>

          {/* Supporting Reference */}
          <div>
            <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
              Supporting Reference & Resource Links (Optional)
            </label>
            <textarea
              id="textarea-task-ref-info"
              value={referenceInfo}
              onChange={(e) => setReferenceInfo(e.target.value)}
              placeholder="Enter drive folder links, procedures, codes, or contact numbers..."
              rows={2}
              className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 leading-relaxed"
            />
          </div>

          {/* Assignment and Due Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
                Assign Action User
              </label>
              <select
                id="select-initial-assignee"
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="">-- Leave Unassigned --</option>
                {actionUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider font-mono">
                Due Date (Optional)
              </label>
              <input
                type="date"
                id="input-due-date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600 font-mono"
              />
            </div>
          </div>

          {/* Modal Footer / Buttons */}
          <div className="flex justify-end space-x-2 border-t border-slate-100 pt-4 mt-6">
            <button
              type="button"
              id="btn-cancel-create"
              onClick={onClose}
              className="px-4 py-2 text-slate-500 hover:text-slate-700 bg-transparent rounded-lg font-medium cursor-pointer transition text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-create-task"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-5 rounded-lg cursor-pointer transition shadow-sm text-xs"
            >
              Create & Dispatch Task
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
