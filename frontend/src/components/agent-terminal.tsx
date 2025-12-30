"use client";

import * as React from "react";
import { useAgentActivityStore, AgentLogEntry } from "@/stores/agent-activity-store";
import { cn } from "@/lib/utils";
import { Terminal, X, CaretDown, CaretUp } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "framer-motion";

export function AgentTerminal() {
    const { logs, isVisible, toggleVisibility } = useAgentActivityStore();
    const scrollRef = React.useRef<HTMLDivElement>(null);
    const [isMinimized, setIsMinimized] = React.useState(false);

    // Auto-scroll to bottom on new logs
    React.useEffect(() => {
        if (scrollRef.current && !isMinimized) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs, isMinimized]);

    if (!isVisible) return null;

    return (
        <div className="h-full flex flex-col bg-[#0d1117] border-l border-[#30363d]">
            {/* Terminal Header */}
            <div className="flex items-center justify-between px-3 py-2 bg-[#161b22] border-b border-[#30363d]">
                <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-green-400" weight="bold" />
                    <span className="text-xs font-mono text-green-400 uppercase tracking-wider">
                        Agent Activity
                    </span>
                    <span className="text-[10px] font-mono text-gray-500">
                        [{logs.length}]
                    </span>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                    >
                        {isMinimized ? <CaretUp className="h-3 w-3" /> : <CaretDown className="h-3 w-3" />}
                    </button>
                    <button
                        onClick={toggleVisibility}
                        className="p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="h-3 w-3" />
                    </button>
                </div>
            </div>

            {/* Terminal Content */}
            <AnimatePresence>
                {!isMinimized && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="flex-1 overflow-hidden"
                    >
                        <div
                            ref={scrollRef}
                            className="h-full overflow-y-auto p-3 space-y-1 font-mono text-xs"
                            style={{ maxHeight: "calc(100vh - 44px)" }}
                        >
                            {logs.length === 0 ? (
                                <div className="text-gray-500 italic">
                                    Waiting for agent activity...
                                    <span className="inline-block w-2 h-3 ml-1 bg-green-400 animate-pulse" />
                                </div>
                            ) : (
                                logs.map((log) => (
                                    <LogEntry key={log.id} log={log} />
                                ))
                            )}
                            {/* Blinking cursor at bottom */}
                            <div className="flex items-center text-green-400 mt-2">
                                <span className="text-gray-500 mr-2">$</span>
                                <span className="inline-block w-2 h-4 bg-green-400 animate-pulse" />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function LogEntry({ log }: { log: AgentLogEntry }) {
    const timestamp = log.timestamp.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });

    const statusColors = {
        start: 'text-yellow-400',
        success: 'text-green-400',
        error: 'text-red-400',
        info: 'text-cyan-400',
    };

    const statusIcons = {
        start: '▶',
        success: '✓',
        error: '✗',
        info: '●',
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-start gap-2 leading-relaxed"
        >
            <span className="text-gray-600 flex-shrink-0">[{timestamp}]</span>
            <span className={cn("flex-shrink-0", statusColors[log.status])}>
                {statusIcons[log.status]}
            </span>
            <span className="text-purple-400 flex-shrink-0">{log.agent}</span>
            <span className="text-gray-400">→</span>
            <span className="text-gray-300">{log.action}</span>
            {log.details && (
                <span className="text-gray-500 truncate max-w-[150px]" title={log.details}>
                    ({log.details})
                </span>
            )}
        </motion.div>
    );
}
