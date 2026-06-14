/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Task } from './types';
import { 
  getStoredUsers, 
  getStoredTasks, 
  getCurrentUserFromStorage, 
  saveUsers, 
  saveTasks, 
  saveCurrentUser 
} from './store';
import Header from './components/Header';
import Login from './components/Login';
import CreateTaskModal from './components/CreateTaskModal';
import TaskDetailSheet from './components/TaskDetailSheet';
import AdminPortal from './components/AdminPortal';
import DeskPortal from './components/DeskPortal';
import ActionPortal from './components/ActionPortal';
import { Shield, Sliders, Users, ClipboardList, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<'admin_desk' | 'operational_overview'>('admin_desk');

  // Load database from LocalStorage once on mount
  useEffect(() => {
    const loadedUsers = getStoredUsers();
    const loadedTasks = getStoredTasks();
    const loadedCurrentUser = getCurrentUserFromStorage();
    
    setUsers(loadedUsers);
    setTasks(loadedTasks);
    setCurrentUser(loadedCurrentUser);
  }, []);

  // Sync state to local storage when changed
  const handleUpdateUsersList = (updatedUsers: User[]) => {
    setUsers(updatedUsers);
    saveUsers(updatedUsers);
  };

  const handleUpdateTasksList = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  // Auth Operations
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    saveCurrentUser(user);
    setSelectedTaskId(null); // Clear selection on switch
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveCurrentUser(null);
    setSelectedTaskId(null);
  };

  const handleSwitchUser = (user: User) => {
    setCurrentUser(user);
    saveCurrentUser(user);
    setSelectedTaskId(null);
  };

  // Admin: User creation and deletion
  const handleCreateUser = (newUser: User) => {
    const updated = [...users, newUser];
    handleUpdateUsersList(updated);
  };

  const handleDeleteUser = (userId: string) => {
    const updated = users.filter(u => u.id !== userId);
    handleUpdateUsersList(updated);
  };

  // Desk User: Task Dispatch
  const handleCreateTask = (task: Task) => {
    const updated = [task, ...tasks];
    handleUpdateTasksList(updated);
    setIsCreateModalOpen(false);
    setSelectedTaskId(task.id); // Auto inspect newly minted task
  };

  // Generic Task State Updator (reassignment, comment, status progression, clarification)
  const handleUpdateTask = (updatedTask: Task) => {
    const updatedList = tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
    handleUpdateTasksList(updatedList);
  };

  // Helper to parse next serial operational reference number (e.g. OP-1008)
  const getNextReferenceNumber = (): string => {
    let maxNum = 1000;
    tasks.forEach(task => {
      const match = task.referenceNumber.match(/OP-(\d+)/);
      if (match) {
        const num = parseInt(match[1]);
        if (num > maxNum) maxNum = num;
      }
    });
    return `OP-${maxNum + 1}`;
  };

  const activeTask = tasks.find(t => t.id === selectedTaskId);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      <AnimatePresence mode="wait">
        {!currentUser ? (
          // LOGIN PORTAL
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <Login users={users} onLogin={handleLogin} />
          </motion.div>
        ) : (
          // APP WORKSPACE
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col"
          >
            {/* Header with quick identity select */}
            <Header 
              currentUser={currentUser} 
              users={users} 
              tasks={tasks}
              onSwitchUser={handleSwitchUser} 
              onLogout={handleLogout} 
            />

            {/* Admin sub-routing panel */}
            {currentUser.role === 'Admin' && (
              <div className="bg-slate-800 text-slate-350 border-b border-slate-700/60 py-2">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-2 text-xs">
                  <button
                    id="btn-admin-tab-desk"
                    onClick={() => {
                      setAdminActiveSubTab('admin_desk');
                      setSelectedTaskId(null);
                    }}
                    className={`px-3 py-1 rounded flex items-center space-x-1.5 transition cursor-pointer ${adminActiveSubTab === 'admin_desk' ? 'bg-amber-600 text-white font-semibold' : 'hover:bg-slate-700/50'}`}
                  >
                    <Users size={12} />
                    <span>Manage User Accounts</span>
                  </button>
                  <button
                    id="btn-admin-tab-overview"
                    onClick={() => {
                      setAdminActiveSubTab('operational_overview');
                      setSelectedTaskId(null);
                    }}
                    className={`px-3 py-1 rounded flex items-center space-x-1.5 transition cursor-pointer ${adminActiveSubTab === 'operational_overview' ? 'bg-amber-600 text-white font-semibold' : 'hover:bg-slate-700/50'}`}
                  >
                    <ClipboardList size={12} />
                    <span>Supervise Operational Desk</span>
                  </button>
                </div>
              </div>
            )}

            {/* Main container */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
              
              {/* Responsive Master-Detail Split Pane */}
              <div className="grid grid-cols-12 gap-6 h-full items-start">
                
                {/* Left Panel: Primary Portal View */}
                <div className={`col-span-12 ${selectedTaskId ? 'lg:col-span-7' : 'col-span-12'} transition-all duration-300`}>
                  
                  {currentUser.role === 'Admin' ? (
                    // Admin View
                    adminActiveSubTab === 'admin_desk' ? (
                      <AdminPortal 
                        users={users} 
                        tasks={tasks} 
                        onCreateUser={handleCreateUser} 
                        onDeleteUser={handleDeleteUser} 
                      />
                    ) : (
                      // Admins can also inspect the Coordinator Desk for global monitoring
                      <DeskPortal 
                        tasks={tasks} 
                        users={users} 
                        selectedTaskId={selectedTaskId} 
                        onSelectTask={setSelectedTaskId} 
                        onOpenCreateModal={() => setIsCreateModalOpen(true)}
                      />
                    )
                  ) : currentUser.role === 'Desk User' ? (
                    // Desk User (Coordinator) Portal
                    <DeskPortal 
                      tasks={tasks} 
                      users={users} 
                      selectedTaskId={selectedTaskId} 
                      onSelectTask={setSelectedTaskId} 
                      onOpenCreateModal={() => setIsCreateModalOpen(true)}
                    />
                  ) : (
                    // Action User (Staff Field Operators) Portal
                    <ActionPortal 
                      tasks={tasks} 
                      currentUser={currentUser}
                      selectedTaskId={selectedTaskId} 
                      onSelectTask={setSelectedTaskId} 
                    />
                  )}

                </div>

                {/* Right Panel: Detail Inspection & Audit Timeline Log */}
                {selectedTaskId && activeTask && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="col-span-12 lg:col-span-5 h-[calc(100vh-180px)] lg:sticky lg:top-6"
                  >
                    <TaskDetailSheet 
                      task={activeTask} 
                      currentUser={currentUser} 
                      users={users}
                      onClose={() => setSelectedTaskId(null)} 
                      onUpdateTask={handleUpdateTask} 
                    />
                  </motion.div>
                )}

              </div>

            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dispatch Creator Modal Overlays */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <CreateTaskModal 
            users={users} 
            nextReferenceNumber={getNextReferenceNumber()} 
            currentUser={currentUser}
            onClose={() => setIsCreateModalOpen(false)} 
            onCreateTask={handleCreateTask} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
