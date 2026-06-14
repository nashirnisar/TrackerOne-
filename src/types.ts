/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Desk User' | 'Action User';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TaskStatus = 'Pending' | 'In Progress' | 'Clarification Requested' | 'Completed';

export type TimelineEventType = 
  | 'created' 
  | 'accepted' 
  | 'status_changed' 
  | 'clarification_requested' 
  | 'clarification_provided' 
  | 'comment_added'
  | 'reassigned' 
  | 'completed';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  timestamp: string;
  performerId: string;
  performerName: string;
  performerRole: UserRole;
  description: string;
  comment?: string;
}

export interface Task {
  id: string;
  referenceNumber: string; // Task Number
  title: string;
  description: string;
  referenceInfo?: string; // Supporting Reference Information
  priority: TaskPriority;
  status: TaskStatus;
  
  // Dates
  dateCreated: string;
  dateAssigned?: string;
  dueDate?: string;
  dateCompleted?: string;
  
  // Ownership
  creatorId: string; // Desk User Name / ID
  creatorName: string;
  
  assignedToId: string | null; // Action User ID
  assignedToName: string | null;
  
  forwardedById?: string; // Forwarded By (Action User who reassigned)
  forwardedByName?: string;
  
  timeline: TimelineEvent[];
}
