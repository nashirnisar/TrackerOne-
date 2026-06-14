/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, User, TimelineEvent, TaskStatus, TaskPriority, TimelineEventType } from '../types';
import { 
  X, 
  Calendar, 
  User as UserIcon, 
  Tag, 
  ChevronRight, 
  MessageSquare, 
  HelpCircle, 
  Send, 
  CheckCircle, 
  Clock, 
  RefreshCw, 
  ArrowRight,
  Clipboard,
  CornerDownRight,
  Plus
} from 'lucide-react';
import { generateId } from '../store';

interface TaskDetailSheetProps {
  task: Task;
  currentUser: User | null;
  users: User[];
  onClose: () => void;
  onUpdateTask: (updatedTask: Task) => void;
}

export default function TaskDetailSheet({ task, currentUser, users, onClose, onUpdateTask }: TaskDetailSheetProps) {
  const [commentText, setCommentText] = useState('');
  const [clarificationText, setClarificationText] = useState('');
  const [reassigneeId, setReassigneeId] = useState('');
  const [activeForm, setActiveForm] = useState<'comment' | 'clarification' | 'reassign' | 'resolve' | null>(null);

  const actionUsers = users.filter(u => u.role === 'Action User');

  // Trigger helper to construct new timeline event and save updated task
  const commitEvent = (
    updatedStatus: TaskStatus,
    eventType: TimelineEventType,
    eventDesc: string,
    comment?: string,
    additionalUpdates?: Partial<Task>
  ) => {
    if (!currentUser) return;

    const newEvent: TimelineEvent = {
      id: generateId('evt'),
      type: eventType,
      timestamp: new Date().toISOString(),
      performerId: currentUser.id,
      performerName: currentUser.name,
      performerRole: currentUser.role,
      description: eventDesc,
      comment: comment?.trim() || undefined
    };

    const updatedTask: Task = {
      ...task,
      status: updatedStatus,
      timeline: [...task.timeline, newEvent],
      ...additionalUpdates
    };

    onUpdateTask(updatedTask);
    setCommentText('');
    setClarificationText('');
    setReassigneeId('');
    setActiveForm(null);
  };

  // 1. Accept Task
  const handleAccept = () => {
    commitEvent(
      'In Progress',
      'accepted',
      'Accepted the task and updated status to In Progress.',
      undefined,
      { dateAssigned: new Date().toISOString() }
    );
  };

  // 2. Assign to Self
  const handleAssignToSelf = () => {
    if (!currentUser) return;
    commitEvent(
      'Pending',
      'reassigned',
      `Assigned task to self: ${currentUser.name}`,
      undefined,
      {
        assignedToId: currentUser.id,
        assignedToName: currentUser.name,
        dateAssigned: new Date().toISOString()
      }
    );
  };

  // 3. Complete Task
  const handleComplete = (comment: string) => {
    commitEvent(
      'Completed',
      'completed',
      'Marked task as Completed.',
      comment,
      { dateCompleted: new Date().toISOString() }
    );
  };

  // 4. Request Clarification
  const handleRequestClarification = (clarificationNotes: string) => {
    commitEvent(
      'Clarification Requested',
      'clarification_requested',
      'Requested further clarification regarding task parameters.',
      clarificationNotes
    );
  };

  // 5. Provide Clarification (Desk User writes answer)
  const handleProvideClarification = (resolutionNotes: string) => {
    // Return back to In Progress once clarified
    commitEvent(
      'In Progress',
      'clarification_provided',
      'Provided clarification and returned status to In Progress.',
      resolutionNotes
    );
  };

  // 6. Reassign Task (to another Action User)
  const handleReassign = (targetUserId: string) => {
    const targetUser = actionUsers.find(u => u.id === targetUserId);
    if (!targetUser) return;

    const prevName = task.assignedToName || 'Unassigned';
    
    commitEvent(
      'Pending', // Reset back to Pending status so new user accepts it explicitly
      'reassigned',
      `Reassigned task from ${prevName} to ${targetUser.name}`,
      commentText ? `Comment: ${commentText}` : undefined,
      {
        assignedToId: targetUser.id,
        assignedToName: targetUser.name,
        forwardedById: currentUser?.id,
        forwardedByName: currentUser?.name,
        dateAssigned: new Date().toISOString()
      }
    );
  };

  // 7. General Comment Added
  const handleAddComment = (comment: string) => {
    commitEvent(
      task.status, // Status remains unchanged
      'comment_added',
      'Added a comment to the progress log.',
      comment
    );
  };

  // Formatting timestamp helper
  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  // Style priority badges
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-50 text-red-700 border-red-200';
      case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Low': return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  // Style status badges
  const getStatusStyle = (status: TaskStatus) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Clarification Requested': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Pending': return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Select timeline marker colors
  const getTimelineMarkerStyle = (type: TimelineEventType) => {
    switch (type) {
      case 'created': return { bg: 'bg-indigo-100 border-indigo-300', text: 'text-indigo-600', dot: 'bg-indigo-600' };
      case 'accepted': return { bg: 'bg-sky-100 border-sky-300', text: 'text-sky-600', dot: 'bg-sky-600' };
      case 'clarification_requested': return { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-600', dot: 'bg-amber-600' };
      case 'clarification_provided': return { bg: 'bg-teal-100 border-teal-300', text: 'text-teal-600', dot: 'bg-teal-600' };
      case 'reassigned': return { bg: 'bg-purple-100 border-purple-300', text: 'text-purple-600', dot: 'bg-purple-600' };
      case 'completed': return { bg: 'bg-emerald-100 border-emerald-300', text: 'text-emerald-600', dot: 'bg-emerald-600' };
      case 'comment_added': return { bg: 'bg-slate-100 border-slate-300', text: 'text-slate-600', dot: 'bg-slate-600' };
      default: return { bg: 'bg-slate-100 border-slate-300', text: 'text-slate-600', dot: 'bg-slate-600' };
    }
  };

  // Check action permissions
  const isAssignee = currentUser && task.assignedToId === currentUser.id;
  const isCreator = currentUser && task.creatorId === currentUser.id;
  const isActionUser = currentUser && currentUser.role === 'Action User';

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="font-mono text-xs font-semibold px-2 py-1 bg-slate-200 text-slate-800 rounded">
            {task.referenceNumber}
          </span>
          <span className={`text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${getStatusStyle(task.status)}`}>
            {task.status}
          </span>
        </div>
        <button
          id="btn-close-detail"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main Content Pane */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Title */}
        <div>
          <h2 className="font-display font-medium text-lg text-slate-900 leading-tight">
            {task.title}
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">
            Created on {formatTime(task.dateCreated)} by {task.creatorName}
          </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 bg-slate-50 rounded-lg p-3.5 border border-slate-100/80 text-xs">
          <div>
            <span className="text-slate-400 font-medium block">Priority</span>
            <span className={`inline-flex items-center mt-1 px-2 py-0.5 rounded-md border font-medium ${getPriorityStyle(task.priority)}`}>
              {task.priority}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-medium block">Assigned Staff</span>
            <span className="text-slate-800 font-medium inline-flex items-center mt-1">
              <UserIcon size={12} className="mr-1 text-slate-400" />
              {task.assignedToName || <span className="italic text-slate-400">Unassigned</span>}
            </span>
          </div>
          {task.dueDate && (
            <div>
              <span className="text-slate-400 font-medium block">Due Date</span>
              <span className="text-slate-800 font-medium inline-flex items-center mt-1">
                <Calendar size={12} className="mr-1 text-slate-400" />
                {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          )}
          {task.forwardedByName && (
            <div>
              <span className="text-slate-400 font-medium block">Forwarded By</span>
              <span className="text-slate-600 inline-flex items-center mt-1">
                <CornerDownRight size={11} className="mr-1 text-slate-400 shrink-0" />
                {task.forwardedByName}
              </span>
            </div>
          )}
        </div>

        {/* Detailed Description */}
        <div className="space-y-2">
          <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
            Task Description
          </h3>
          <div className="text-sm text-slate-700 bg-white border border-slate-100 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
            {task.description}
          </div>
        </div>

        {/* Reference Material */}
        {task.referenceInfo && (
          <div className="space-y-1.5">
            <h3 className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
              Supporting References / Attachments
            </h3>
            <div className="text-xs text-slate-600 bg-blue-50/40 border border-blue-50/80 rounded-lg p-3">
              {task.referenceInfo}
            </div>
          </div>
        )}

        {/* Task Core Workflows for Action Users & Coordinators */}
        {currentUser && (
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <h3 className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider">
              Interactive Operational Actions
            </h3>

            {/* If task is Unassigned and user is Action User, let them self-assign */}
            {!task.assignedToId && isActionUser && (
              <button
                id="btn-action-self-assign"
                onClick={handleAssignToSelf}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-2 px-3 rounded-lg flex items-center justify-center space-x-1 cursor-pointer transition shadow-sm"
              >
                <Plus size={14} />
                <span>Assign Task to Self</span>
              </button>
            )}

            {/* Quick action buttons for the assigned operator */}
            {isAssignee && task.status === 'Pending' && (
              <button
                id="btn-action-accept"
                onClick={handleAccept}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium py-2.5 px-3 rounded-lg flex items-center justify-center space-x-2 cursor-pointer transition shadow"
              >
                <CheckCircle size={15} />
                <span>Accept Responsibility & Mark In Progress</span>
              </button>
            )}

            {/* Primary actions row for Assignees or Coordinators */}
            <div className="flex flex-wrap gap-2">
              {/* Operator completed task, and status isn't Completed yet */}
              {isAssignee && task.status !== 'Completed' && task.status !== 'Pending' && (
                <button
                  id="btn-trigger-complete-ui"
                  onClick={() => setActiveForm(activeForm === 'resolve' ? null : 'resolve')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium py-2 px-3.5 rounded-lg flex items-center space-x-1.5 cursor-pointer transition"
                >
                  <CheckCircle size={14} />
                  <span>Submit Completion</span>
                </button>
              )}

              {/* Operator requests clarification */}
              {isAssignee && task.status === 'In Progress' && (
                <button
                  id="btn-trigger-clarify-ui"
                  onClick={() => setActiveForm(activeForm === 'clarification' ? null : 'clarification')}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium py-2 px-3 rounded-lg flex items-center space-x-1.5 cursor-pointer transition"
                >
                  <HelpCircle size={14} />
                  <span>Request Clarification</span>
                </button>
              )}

              {/* Desk Coordinator provides clarification */}
              {isCreator && task.status === 'Clarification Requested' && (
                <button
                  id="btn-trigger-desk-resolve-ui"
                  onClick={() => setActiveForm(activeForm === 'resolve' ? null : 'resolve')}
                  className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium py-2 px-3 rounded-lg flex items-center space-x-1.5 cursor-pointer transition"
                >
                  <Send size={14} />
                  <span>Provide Clarification</span>
                </button>
              )}

              {/* Reassignment trigger (Action User can forward to other Action Staff, Desk User can reassign) */}
              {(isAssignee || isCreator || currentUser.role === 'Admin') && task.status !== 'Completed' && (
                <button
                  id="btn-trigger-reassign-ui"
                  onClick={() => setActiveForm(activeForm === 'reassign' ? null : 'reassign')}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium py-2 px-3 rounded-lg flex items-center space-x-1.5 cursor-pointer transition"
                >
                  <ArrowRight size={14} className="rotate-45" />
                  <span>Forward / Reassign</span>
                </button>
              )}

              {/* Add Comment */}
              <button
                id="btn-trigger-comment-ui"
                onClick={() => setActiveForm(activeForm === 'comment' ? null : 'comment')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-2 px-3.5 rounded-lg flex items-center space-x-1.5 cursor-pointer transition border border-slate-200"
              >
                <MessageSquare size={14} />
                <span>Add Progress Comment</span>
              </button>
            </div>

            {/* EXPANDABLE FORMS */}
            
            {/* 1. Comment Form */}
            {activeForm === 'comment' && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-155 space-y-2">
                <label className="block text-[11px] font-mono text-slate-500 font-semibold uppercase">Add Comment</label>
                <textarea
                  id="txt-comment-body"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Type an update or comment..."
                  className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[60px]"
                />
                <div className="flex justify-end space-x-2">
                  <button onClick={() => setActiveForm(null)} className="text-slate-500 text-xs hover:underline cursor-pointer">Cancel</button>
                  <button
                    id="btn-submit-comment"
                    disabled={!commentText.trim()}
                    onClick={() => handleAddComment(commentText)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium py-1 px-3 rounded-md cursor-pointer disabled:opacity-50"
                  >
                    Post Comment
                  </button>
                </div>
              </div>
            )}

            {/* 2. Clarification Form (Action User is asking) */}
            {activeForm === 'clarification' && (
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-150 space-y-2">
                <label className="block text-[11px] font-mono text-amber-700 font-semibold uppercase">What needs clarification?</label>
                <textarea
                  id="txt-clarification-body"
                  value={clarificationText}
                  onChange={(e) => setClarificationText(e.target.value)}
                  placeholder="Detail what reference or directions you need clarified..."
                  className="w-full text-xs p-2 border border-amber-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 min-h-[70px]"
                />
                <div className="flex justify-end space-x-2">
                  <button onClick={() => setActiveForm(null)} className="text-slate-500 text-xs hover:underline cursor-pointer font-medium">Cancel</button>
                  <button
                    id="btn-submit-clarification"
                    disabled={!clarificationText.trim()}
                    onClick={() => handleRequestClarification(clarificationText)}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-medium py-1 px-3 rounded-md cursor-pointer disabled:opacity-50"
                  >
                    Submit Clarification Request
                  </button>
                </div>
              </div>
            )}

            {/* 3. Reassign Task Form */}
            {activeForm === 'reassign' && (
              <div className="bg-purple-50 p-3 rounded-lg border border-purple-150 space-y-2">
                <label className="block text-[11px] font-mono text-purple-700 font-semibold uppercase">Select Staff Member</label>
                <select
                  id="select-reassignee"
                  value={reassigneeId}
                  onChange={(e) => setReassigneeId(e.target.value)}
                  className="w-full text-xs p-2 border border-purple-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="">-- Choose Operator --</option>
                  {actionUsers
                    .filter(u => u.id !== task.assignedToId)
                    .map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))
                  }
                </select>
                <textarea
                  id="txt-reassign-comment"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Reason for forwarding / hand-off..."
                  className="w-full text-xs p-2 border border-purple-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-purple-500 min-h-[50px]"
                />
                <div className="flex justify-end space-x-2">
                  <button onClick={() => setActiveForm(null)} className="text-slate-500 text-xs hover:underline cursor-pointer">Cancel</button>
                  <button
                    id="btn-submit-reassign"
                    disabled={!reassigneeId}
                    onClick={() => handleReassign(reassigneeId)}
                    className="bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-medium py-1.5 px-3 rounded-md cursor-pointer disabled:opacity-50"
                  >
                    Forward Task
                  </button>
                </div>
              </div>
            )}

            {/* 4. Complete / Reply Resolve Form */}
            {activeForm === 'resolve' && (
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                <label className="block text-[11px] font-mono text-slate-700 font-semibold uppercase">
                  {task.status === 'Clarification Requested' ? 'Respond to Clarification Request' : 'Completion Summary'}
                </label>
                <textarea
                  id="txt-resolve-comment"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={
                    task.status === 'Clarification Requested'
                      ? 'Provide the missing details to resume operation...'
                      : 'Provide an operational summary of your complete work...'
                  }
                  className="w-full text-xs p-2 border border-slate-200 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[70px]"
                />
                <div className="flex justify-end space-x-2">
                  <button onClick={() => setActiveForm(null)} className="text-slate-500 text-xs hover:underline cursor-pointer">Cancel</button>
                  <button
                    id="btn-submit-resolve"
                    disabled={!commentText.trim()}
                    onClick={() => {
                      if (task.status === 'Clarification Requested') {
                        handleProvideClarification(commentText);
                      } else {
                        handleComplete(commentText);
                      }
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium py-1 px-3 rounded-md cursor-pointer disabled:opacity-50"
                  >
                    Submit
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Vertical Audit Trail Timeline View */}
        <div className="border-t border-slate-100 pt-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider flex items-center">
              <Clipboard size={12} className="mr-1.5 text-slate-400" />
              Comprehensive Audit Trail
            </h3>
            <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-500">
              {task.timeline.length} event logs
            </span>
          </div>

          <div className="relative pl-6 space-y-5 before:absolute before:bottom-0 before:top-2 before:left-[11px] before:w-[1.5px] before:bg-slate-200">
            {task.timeline.map((event, index) => {
              const styles = getTimelineMarkerStyle(event.type);
              return (
                <div key={event.id || index} className="relative text-xs leading-normal">
                  {/* Timeline Badge Dot */}
                  <div className={`absolute -left-[21px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white flex items-center justify-center ${styles.dot} shadow-sm ring-1 ring-slate-100`}></div>
                  
                  {/* Event Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-700 font-mono">
                      {event.performerName}
                      <span className="font-normal text-slate-400 text-[10px] ml-1 bg-slate-100 px-1 py-0.2 rounded border border-slate-200">
                        {event.performerRole}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {formatTime(event.timestamp)}
                    </span>
                  </div>

                  {/* Operational Change Log Description */}
                  <div className="mt-1 font-sans text-[12px] text-slate-800 font-medium">
                    {event.description}
                  </div>

                  {/* Attached user note/comment */}
                  {event.comment && (
                    <div className="mt-1.5 p-2 rounded-md bg-slate-50 border border-slate-100/80 text-[11px] leading-relaxed text-slate-600 font-sans italic">
                      {event.comment}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
