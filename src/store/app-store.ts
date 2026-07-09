import { create } from 'zustand';
import type { Applicant, Application, NotificationRecord } from '@/types';

interface AppState {
  applicant: Applicant | null;
  applications: Application[];
  currentApplication: Application | null;
  notifications: NotificationRecord[];
  unreadCount: number;
  sidebarOpen: boolean;
  darkMode: boolean;

  setApplicant: (applicant: Applicant | null) => void;
  setApplications: (applications: Application[]) => void;
  setCurrentApplication: (application: Application | null) => void;
  setNotifications: (notifications: NotificationRecord[]) => void;
  setUnreadCount: (count: number) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleDarkMode: () => void;
  initializeDarkMode: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  applicant: null,
  applications: [],
  currentApplication: null,
  notifications: [],
  unreadCount: 0,
  sidebarOpen: true,
  darkMode: false,

  setApplicant: (applicant) => set({ applicant }),
  setApplications: (applications) => set({ applications }),
  setCurrentApplication: (currentApplication) => set({ currentApplication }),
  setNotifications: (notifications) => set({ notifications }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleDarkMode: () =>
    set((state) => {
      const newDarkMode = !state.darkMode;
      if (newDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('darkMode', String(newDarkMode));
      return { darkMode: newDarkMode };
    }),
  initializeDarkMode: () => {
    const stored = localStorage.getItem('darkMode');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const darkMode = stored ? stored === 'true' : prefersDark;
    if (darkMode) {
      document.documentElement.classList.add('dark');
    }
    set({ darkMode });
  },
}));
