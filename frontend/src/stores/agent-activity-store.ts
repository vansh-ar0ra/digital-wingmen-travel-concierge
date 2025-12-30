import { create } from 'zustand';

export interface AgentLogEntry {
    id: string;
    timestamp: Date;
    agent: string;
    action: string;
    status: 'start' | 'success' | 'error' | 'info';
    details?: string;
}

interface AgentActivityState {
    logs: AgentLogEntry[];
    isVisible: boolean;
    addLog: (entry: Omit<AgentLogEntry, 'id' | 'timestamp'>) => void;
    clearLogs: () => void;
    toggleVisibility: () => void;
}

export const useAgentActivityStore = create<AgentActivityState>((set, get) => ({
    logs: [],
    // Hidden by default; opened via header accordion button
    isVisible: false,

    addLog: (entry) => {
        const newLog: AgentLogEntry = {
            ...entry,
            id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date(),
        };
        set((state) => ({
            logs: [...state.logs, newLog].slice(-100), // Keep last 100 logs
        }));
    },

    clearLogs: () => set({ logs: [] }),

    toggleVisibility: () => set((state) => ({ isVisible: !state.isVisible })),
}));

// Helper function to simulate agent activity
export function simulateAgentActivity(messages: Array<{ agent: string; action: string; status: 'start' | 'success' | 'error' | 'info'; details?: string; delay: number }>) {
    const { addLog } = useAgentActivityStore.getState();

    messages.forEach((msg, index) => {
        setTimeout(() => {
            addLog({
                agent: msg.agent,
                action: msg.action,
                status: msg.status,
                details: msg.details,
            });
        }, msg.delay);
    });
}
