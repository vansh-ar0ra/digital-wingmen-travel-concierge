"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSessionStore, ConversationHistory } from "@/stores/session-store";
import {
    X,
    ClockCounterClockwise,
    Trash,
    ChatCircle,
    CaretRight,
} from "@phosphor-icons/react";

interface TravelHistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
}

export function TravelHistoryPanel({ isOpen, onClose }: TravelHistoryPanelProps) {
    const { conversationHistory, loadConversation, deleteConversation } = useSessionStore();

    const handleLoadConversation = (id: string) => {
        loadConversation(id);
        onClose();
    };

    const handleDeleteConversation = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        deleteConversation(id);
    };

    const formatDate = (date: Date) => {
        const d = new Date(date);
        const now = new Date();
        const diff = now.getTime() - d.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        } else if (days === 1) {
            return "Yesterday";
        } else if (days < 7) {
            return d.toLocaleDateString([], { weekday: "long" });
        } else {
            return d.toLocaleDateString([], { month: "short", day: "numeric" });
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed left-0 top-0 z-50 h-full w-80 bg-canvas-base border-r border-white/10 shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/5">
                            <div className="flex items-center gap-2">
                                <ClockCounterClockwise className="h-5 w-5 text-brand-indigo" weight="fill" />
                                <h2 className="font-semibold text-text-primary">Travel History</h2>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-1.5 rounded-lg hover:bg-white/5 text-text-secondary hover:text-text-primary transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Conversation List */}
                        <div className="flex-1 overflow-y-auto">
                            {conversationHistory.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                                    <ChatCircle className="h-12 w-12 text-text-tertiary mb-3" />
                                    <p className="text-sm text-text-secondary">No conversation history yet</p>
                                    <p className="text-xs text-text-tertiary mt-1">
                                        Your past travel conversations will appear here
                                    </p>
                                </div>
                            ) : (
                                <div className="p-2 space-y-1">
                                    {conversationHistory.map((conversation) => (
                                        <ConversationItem
                                            key={conversation.id}
                                            conversation={conversation}
                                            formatDate={formatDate}
                                            onLoad={() => handleLoadConversation(conversation.id)}
                                            onDelete={(e) => handleDeleteConversation(e, conversation.id)}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {conversationHistory.length > 0 && (
                            <div className="p-3 border-t border-white/5">
                                <p className="text-xs text-text-tertiary text-center">
                                    {conversationHistory.length} conversation{conversationHistory.length > 1 ? "s" : ""}
                                </p>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

interface ConversationItemProps {
    conversation: ConversationHistory;
    formatDate: (date: Date) => string;
    onLoad: () => void;
    onDelete: (e: React.MouseEvent) => void;
}

function ConversationItem({ conversation, formatDate, onLoad, onDelete }: ConversationItemProps) {
    const messageCount = conversation.messages.length;
    const userMessages = conversation.messages.filter((m) => m.type === "user").length;

    return (
        <motion.button
            onClick={onLoad}
            className={cn(
                "w-full text-left p-3 rounded-xl",
                "bg-canvas-surface hover:bg-canvas-highlight",
                "border border-white/5 hover:border-white/10",
                "transition-all duration-200 group"
            )}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                        {conversation.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-text-tertiary">
                            {formatDate(conversation.lastMessageAt)}
                        </span>
                        <span className="text-text-tertiary">•</span>
                        <span className="text-xs text-text-tertiary">
                            {messageCount} messages
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={onDelete}
                        className="p-1.5 rounded-lg hover:bg-red-500/10 text-text-tertiary hover:text-red-400 transition-colors"
                        title="Delete conversation"
                    >
                        <Trash className="h-4 w-4" />
                    </button>
                    <CaretRight className="h-4 w-4 text-text-tertiary" />
                </div>
            </div>
        </motion.button>
    );
}
