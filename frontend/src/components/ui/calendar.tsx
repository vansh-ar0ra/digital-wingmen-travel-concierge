"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

interface CalendarProps {
    selectedStartDate?: string;
    selectedEndDate?: string;
    onDateSelect: (date: string, isStart: boolean) => void;
    minDate?: string;
    maxDate?: string;
    compact?: boolean;
    className?: string;
    initialMonth?: Date;
    initialView?: CalendarView;
    selectionStartHint?: string;
    selectionEndHint?: string;
}

type CalendarView = "year" | "month" | "day";

export function Calendar({ 
    selectedStartDate, 
    selectedEndDate, 
    onDateSelect, 
    minDate, 
    maxDate, 
    compact = false, 
    className, 
    initialMonth,
    initialView = "day",
    selectionStartHint = "Select check-in",
    selectionEndHint = "Select check-out (or click start date to change)"
}: CalendarProps) {
    const [currentMonth, setCurrentMonth] = React.useState(initialMonth || new Date());
    const [view, setView] = React.useState<CalendarView>(initialView);

    // Update current month when initialMonth prop changes
    React.useEffect(() => {
        if (initialMonth) {
            setCurrentMonth(initialMonth);
        }
    }, [initialMonth]);

    // Sync selectingStart state with actual selection state
    const hasStartDate = selectedStartDate && selectedStartDate.trim() !== "";
    const hasEndDate = selectedEndDate && selectedEndDate.trim() !== "";

    // Parse date strings to avoid timezone issues
    const parseDateString = (dateStr: string): Date => {
        const [year, month, day] = dateStr.split('-').map(Number);
        return new Date(year, month - 1, day);
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minDateObj = minDate ? parseDateString(minDate) : today;
    minDateObj.setHours(0, 0, 0, 0);
    const maxDateObj = maxDate ? parseDateString(maxDate) : null;
    if (maxDateObj) maxDateObj.setHours(23, 59, 59, 999);

    // Get days in month
    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek, year, month };
    };

    const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth);

    const monthNames = compact
        ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const dayNames = compact
        ? ["S", "M", "T", "W", "T", "F", "S"]
        : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Check if we can navigate to previous/next month
    const canGoToPreviousMonth = () => {
        if (!minDateObj) return true;
        const prevMonthEnd = new Date(year, month, 0);
        prevMonthEnd.setHours(23, 59, 59, 999);
        return prevMonthEnd >= minDateObj;
    };

    const canGoToNextMonth = () => {
        if (!maxDateObj) return true;
        const nextMonth = new Date(year, month + 1, 1);
        nextMonth.setHours(0, 0, 0, 0);
        return nextMonth <= maxDateObj;
    };

    const previousMonth = () => {
        if (view === "day") {
            if (canGoToPreviousMonth()) {
                setCurrentMonth(new Date(year, month - 1));
            }
        } else if (view === "year") {
            setCurrentMonth(new Date(year - 12, month));
        }
    };

    const nextMonth = () => {
        if (view === "day") {
            if (canGoToNextMonth()) {
                setCurrentMonth(new Date(year, month + 1));
            }
        } else if (view === "year") {
            setCurrentMonth(new Date(year + 12, month));
        }
    };

    const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleDateClick = (day: number) => {
        const selectedDate = new Date(year, month, day);
        selectedDate.setHours(0, 0, 0, 0);
        const dateString = formatDate(selectedDate);

        if (selectedDate < minDateObj) return;
        if (maxDateObj && selectedDate > maxDateObj) return;

        const hasStartDate = selectedStartDate && selectedStartDate.trim() !== "";
        const hasEndDate = selectedEndDate && selectedEndDate.trim() !== "";

        if (hasStartDate && dateString === selectedStartDate) {
            onDateSelect("", true);
            if (hasEndDate) onDateSelect("", false);
            return;
        }

        if (hasEndDate && dateString === selectedEndDate) {
            onDateSelect("", false);
            return;
        }

        if (!hasStartDate || (hasStartDate && hasEndDate)) {    
            onDateSelect(dateString, true);
            if (hasEndDate) onDateSelect("", false);
            return;
        }

        if (hasStartDate && !hasEndDate) {
            const startDateObj = parseDateString(selectedStartDate);
            startDateObj.setHours(0, 0, 0, 0);

            if (selectedDate < startDateObj) {
                onDateSelect(dateString, true);
                onDateSelect(selectedStartDate, false);
            } else {
                onDateSelect(dateString, false);
            }
        }
    };

    const isDateInRange = (day: number) => {
        if (!selectedStartDate || !selectedEndDate) return false;
        const date = new Date(year, month, day);
        date.setHours(0, 0, 0, 0);
        const start = parseDateString(selectedStartDate);
        start.setHours(0, 0, 0, 0);
        const end = parseDateString(selectedEndDate);
        end.setHours(23, 59, 59, 999);
        return date >= start && date <= end;
    };

    const isDateSelected = (day: number) => {
        if (!selectedStartDate && !selectedEndDate) return false;
        const dateString = formatDate(new Date(year, month, day));
        return (selectedStartDate && dateString === selectedStartDate) || (selectedEndDate && dateString === selectedEndDate);
    };

    const isDateDisabled = (day: number) => {
        const date = new Date(year, month, day);
        date.setHours(0, 0, 0, 0);
        if (date < minDateObj) return true;
        if (maxDateObj && date > maxDateObj) return true;
        return false;
    };

    const years = Array.from({ length: 12 }, (_, i) => {
        const startYear = Math.floor(year / 12) * 12;
        return startYear + i;
    });

    const calendarDays = [];
    const cellHeight = compact ? "h-8" : "h-10";
    const emptyHeight = compact ? "h-8" : "h-10";

    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarDays.push(<div key={`empty-${i}`} className={emptyHeight} />);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        calendarDays.push(
            <button
                key={day}
                onClick={() => handleDateClick(day)}
                disabled={isDateDisabled(day)}
                className={cn(
                    cellHeight,
                    "w-full rounded-lg font-medium transition-all duration-200",
                    compact ? "text-xs" : "text-sm",
                    isDateSelected(day)
                        ? "bg-brand-indigo text-white shadow-glow"
                        : isDateInRange(day)
                            ? "bg-brand-indigo/20 text-white"
                            : isDateDisabled(day)
                                ? "text-text-tertiary/30 cursor-not-allowed"
                                : "text-text-primary hover:bg-white/10 hover:text-white"
                )}
            >
                {day}
            </button>
        );
    }

    return (
        <div className={cn("w-full", compact ? "space-y-2 max-w-[320px]" : "space-y-4", className)}> 
            <div className="flex items-center justify-between">
                <button
                    onClick={previousMonth}
                    disabled={view === "day" && !canGoToPreviousMonth()}
                    className={cn(
                        "flex items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors",
                        compact ? "h-6 w-6" : "h-8 w-8",
                        view === "day" && !canGoToPreviousMonth() && "opacity-30 cursor-not-allowed",
                        view === "month" && "opacity-0 pointer-events-none"
                    )}
                >
                    <CaretLeft className={compact ? "h-3 w-3" : "h-4 w-4"} weight="bold" />
                </button>
                <button 
                    onClick={() => {
                        if (view === "day") setView("month");
                        else if (view === "month") setView("year");
                    }}
                    className={cn(
                        "font-semibold text-white hover:text-brand-indigo transition-colors", 
                        compact ? "text-xs" : "text-sm"
                    )}
                >
                    {view === "day" && `${monthNames[month]} ${year}`}
                    {view === "month" && `${year}`}
                    {view === "year" && `${years[0]} - ${years[years.length - 1]}`}
                </button>
                <button
                    onClick={nextMonth}
                    disabled={view === "day" && !canGoToNextMonth()}
                    className={cn(
                        "flex items-center justify-center rounded-lg bg-canvas-surface border border-white/10 text-text-primary hover:bg-white/5 transition-colors",
                        compact ? "h-6 w-6" : "h-8 w-8",
                        view === "day" && !canGoToNextMonth() && "opacity-30 cursor-not-allowed",
                        view === "month" && "opacity-0 pointer-events-none"
                    )}
                >
                    <CaretRight className={compact ? "h-3 w-3" : "h-4 w-4"} weight="bold" />
                </button>
            </div>

            {view === "day" && (
                <>
                    <div className="grid grid-cols-7 gap-0.5">
                        {dayNames.map((day, idx) => (
                            <div key={`${day}-${idx}`} className={cn(
                                "flex items-center justify-center font-medium text-text-tertiary",
                                compact ? "h-5 text-[10px]" : "h-8 text-xs"
                            )}>
                                {day}
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-0.5">
                        {calendarDays}
                    </div>
                </>
            )}

            {view === "month" && (
                <div className="grid grid-cols-3 gap-2 py-2">
                    {monthNames.map((m, i) => (
                        <button
                            key={m}
                            onClick={() => {
                                setCurrentMonth(new Date(year, i));
                                setView("day");
                            }}
                            className={cn(
                                "py-4 rounded-xl border border-white/5 bg-white/5 text-white font-medium hover:bg-brand-indigo hover:border-brand-indigo transition-all",
                                compact ? "text-xs" : "text-sm",
                                month === i && "bg-brand-indigo border-brand-indigo shadow-glow"
                            )}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            )}

            {view === "year" && (
                <div className="grid grid-cols-3 gap-2 py-2">
                    {years.map((y) => (
                        <button
                            key={y}
                            onClick={() => {
                                setCurrentMonth(new Date(y, month));
                                setView("month");
                            }}
                            className={cn(
                                "py-4 rounded-xl border border-white/5 bg-white/5 text-white font-medium hover:bg-brand-indigo hover:border-brand-indigo transition-all",
                                compact ? "text-xs" : "text-sm",
                                year === y && "bg-brand-indigo border-brand-indigo shadow-glow"
                            )}
                        >
                            {y}
                        </button>
                    ))}
                </div>
            )}

            <div className={cn("text-text-tertiary text-center", compact ? "text-[10px]" : "text-xs")}>
                {view === "year" ? "Select year" : view === "month" ? "Select month" : (!hasStartDate ? selectionStartHint : !hasEndDate ? selectionEndHint : "Dates selected")}
            </div>
        </div>
    );
}
