/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Task, TaskPriority, TaskStatus, TimelineEvent, UserRole } from './types';

// Default mock users
const DEFAULT_USERS: User[] = [
  {
    id: 'usr-admin-1',
    email: 'admin@trackerone.com',
    name: 'System Admin (Steve)',
    role: 'Admin',
    createdAt: '2026-06-11T08:00:00-07:00'
  },
  {
    id: 'usr-desk-1',
    email: 'coordinator@trackerone.com',
    name: 'Operational Coordinator',
    role: 'Desk User',
    createdAt: '2026-06-11T08:15:00-07:00'
  },
  {
    id: 'usr-action-1',
    email: 'john.action@trackerone.com',
    name: 'John Doe (Technical Lead)',
    role: 'Action User',
    createdAt: '2026-06-11T09:00:00-07:00'
  },
  {
    id: 'usr-action-2',
    email: 'sarah.action@trackerone.com',
    name: 'Sarah Jenkins (Facilities Mgmt)',
    role: 'Action User',
    createdAt: '2026-06-11T09:30:00-07:00'
  },
  {
    id: 'usr-action-3',
    email: 'david.action@trackerone.com',
    name: 'David Chen (Public Relations)',
    role: 'Action User',
    createdAt: '2026-06-11T10:00:00-07:00'
  }
];

// Helper to generate a unique ID
export const generateId = (prefix: string = 'id'): string => {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
};

// Default mock tasks representing operations in different stages
const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-101',
    referenceNumber: 'OP-1004',
    title: 'Verify Fire Alarm Certification',
    description: 'Perform annual inspection of fire extinguishers and alarm systems across wings A and B. Compile a regulatory compliance log.',
    referenceInfo: 'Certificates can be accessed on the Shared Drive folder under Operations/Compliance/2026.',
    priority: 'High',
    status: 'Completed',
    dateCreated: '2026-06-12T09:00:00-07:00',
    dateAssigned: '2026-06-12T09:05:00-07:00',
    dateCompleted: '2026-06-12T16:00:00-07:00',
    creatorId: 'usr-desk-1',
    creatorName: 'Operational Coordinator',
    assignedToId: 'usr-action-2',
    assignedToName: 'Sarah Jenkins (Facilities Mgmt)',
    timeline: [
      {
        id: 'evt-1',
        type: 'created',
        timestamp: '2026-06-12T09:00:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Task created and reference number OP-1004 assigned.'
      },
      {
        id: 'evt-2',
        type: 'reassigned',
        timestamp: '2026-06-12T09:05:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Assigned to Sarah Jenkins (Facilities Mgmt)'
      },
      {
        id: 'evt-3',
        type: 'accepted',
        timestamp: '2026-06-12T10:15:00-07:00',
        performerId: 'usr-action-2',
        performerName: 'Sarah Jenkins (Facilities Mgmt)',
        performerRole: 'Action User',
        description: 'Accepted task and moved status to In Progress.',
        comment: 'Gathering certification logs and setting up visual inspection walk.'
      },
      {
        id: 'evt-4',
        type: 'completed',
        timestamp: '2026-06-12T16:00:00-07:00',
        performerId: 'usr-action-2',
        performerName: 'Sarah Jenkins (Facilities Mgmt)',
        performerRole: 'Action User',
        description: 'Marked as Completed.',
        comment: 'Inspection complete. All extinguishers have been tagged and validated. Uploaded standard logs to cloud. Wing A and Wing B are 100% compliant.'
      }
    ]
  },
  {
    id: 'task-102',
    referenceNumber: 'OP-1005',
    title: 'SLA Update for Cloud Hosting Service',
    description: 'Review contract renewal drafts for Cloud-Sync Platform and negotiate SLA uptime commitment from 99.9% to 99.95%. Verify pricing options for any upgrade.',
    referenceInfo: 'Review proposal PDF linked in company channel as of June 8.',
    priority: 'Medium',
    status: 'Clarification Requested',
    dateCreated: '2026-06-13T08:10:00-07:00',
    dateAssigned: '2026-06-13T08:30:00-07:00',
    creatorId: 'usr-desk-1',
    creatorName: 'Operational Coordinator',
    assignedToId: 'usr-action-1',
    assignedToName: 'John Doe (Technical Lead)',
    timeline: [
      {
        id: 'evt-5',
        type: 'created',
        timestamp: '2026-06-13T08:10:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Task created.'
      },
      {
        id: 'evt-6',
        type: 'reassigned',
        timestamp: '2026-06-13T08:30:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Assigned to John Doe (Technical Lead)'
      },
      {
        id: 'evt-7',
        type: 'accepted',
        timestamp: '2026-06-13T08:45:00-07:00',
        performerId: 'usr-action-1',
        performerName: 'John Doe (Technical Lead)',
        performerRole: 'Action User',
        description: 'Accepted task and commenced review.',
        comment: 'Initiated communications with vendor account executive.'
      },
      {
        id: 'evt-8',
        type: 'clarification_requested',
        timestamp: '2026-06-13T09:12:00-07:00',
        performerId: 'usr-action-1',
        performerName: 'John Doe (Technical Lead)',
        performerRole: 'Action User',
        description: 'Requested task clarification from Operational Coordinator.',
        comment: 'Should we request direct billing penalties inside the agreement, or is standard SLA credit back sufficient?'
      }
    ]
  },
  {
    id: 'task-103',
    referenceNumber: 'OP-1006',
    title: 'PR Response for Event Venue Upgrade',
    description: 'Draft the official public relations statement highlighting our recent environmental upgrades in the main assembly center.',
    referenceInfo: 'Focus on geothermal heating conversion, smart window filters, and reclaimed oak wall accents.',
    priority: 'Low',
    status: 'In Progress',
    dateCreated: '2026-06-13T08:20:00-07:00',
    dateAssigned: '2026-06-13T08:35:00-07:00',
    creatorId: 'usr-desk-1',
    creatorName: 'Operational Coordinator',
    assignedToId: 'usr-action-3',
    assignedToName: 'David Chen (Public Relations)',
    timeline: [
      {
        id: 'evt-9',
        type: 'created',
        timestamp: '2026-06-13T08:20:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Task created.'
      },
      {
        id: 'evt-10',
        type: 'reassigned',
        timestamp: '2026-06-13T08:35:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Assigned to David Chen (Public Relations)'
      },
      {
        id: 'evt-11',
        type: 'accepted',
        timestamp: '2026-06-13T10:00:00-07:00',
        performerId: 'usr-action-3',
        performerName: 'David Chen (Public Relations)',
        performerRole: 'Action User',
        description: 'Accepted task and initialized outline.',
        comment: 'Draft is underway. Will share first draft with the executive team before publishing.'
      }
    ]
  },
  {
    id: 'task-104',
    referenceNumber: 'OP-1007',
    title: 'Server Cluster Emergency Cooling Failure',
    description: 'Server room B temperature is increasing. The primary cooling unit displays code E4: Fan overload. Server racks are operating at 34°C.',
    referenceInfo: 'Call technician lines immediately or engage backup venting systems.',
    priority: 'Critical',
    status: 'Pending',
    dateCreated: '2026-06-13T10:15:00-07:00',
    dateAssigned: '2026-06-13T10:15:00-07:00',
    creatorId: 'usr-desk-1',
    creatorName: 'Operational Coordinator',
    assignedToId: 'usr-action-2',
    assignedToName: 'Sarah Jenkins (Facilities Mgmt)',
    timeline: [
      {
        id: 'evt-12',
        type: 'created',
        timestamp: '2026-06-13T10:15:00-07:00',
        performerId: 'usr-desk-1',
        performerName: 'Operational Coordinator',
        performerRole: 'Desk User',
        description: 'Emergency critical task created and assigned directly.'
      }
    ]
  }
];

// Initialize local storage states if not already done
export const getStoredUsers = (): User[] => {
  const data = localStorage.getItem('trackerone_users');
  if (!data) {
    localStorage.setItem('trackerone_users', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  return JSON.parse(data);
};

export const getStoredTasks = (): Task[] => {
  const data = localStorage.getItem('trackerone_tasks');
  if (!data) {
    localStorage.setItem('trackerone_tasks', JSON.stringify(DEFAULT_TASKS));
    return DEFAULT_TASKS;
  }
  return JSON.parse(data);
};

export const saveUsers = (users: User[]): void => {
  localStorage.setItem('trackerone_users', JSON.stringify(users));
};

export const saveTasks = (tasks: Task[]): void => {
  localStorage.setItem('trackerone_tasks', JSON.stringify(tasks));
};

export const getCurrentUserFromStorage = (): User | null => {
  const data = localStorage.getItem('trackerone_current_user');
  if (!data) {
    // Default to Operational Coordinator as initial user to make experience seamless
    const coord = DEFAULT_USERS[1];
    localStorage.setItem('trackerone_current_user', JSON.stringify(coord));
    return coord;
  }
  return JSON.parse(data);
};

export const saveCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem('trackerone_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('trackerone_current_user');
  }
};
