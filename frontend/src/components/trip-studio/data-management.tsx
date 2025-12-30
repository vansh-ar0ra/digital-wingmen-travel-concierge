"use client";

import * as React from "react";
import { useTripStore } from "@/stores/trip-store";
import { Button } from "@/components/ui/button";
import { Download, Upload, Trash } from "@phosphor-icons/react";

/**
 * Data Management Component
 * Provides UI for exporting, importing, and managing calendar data
 */
export function DataManagement() {
    const exportToJSON = useTripStore((state) => state.exportToJSON);
    const importFromJSON = useTripStore((state) => state.importFromJSON);
    const clearAllData = useTripStore((state) => state.clearAllData);
    const [showConfirm, setShowConfirm] = React.useState(false);

    const handleExport = () => {
        try {
            const jsonData = exportToJSON();
            const blob = new Blob([jsonData], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `travel-calendar-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            console.log("Calendar data exported successfully");
        } catch (error) {
            console.error("Failed to export calendar data:", error);
            alert("Failed to export calendar data");
        }
    };

    const handleImport = () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json";
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            try {
                const text = await file.text();
                importFromJSON(text);
                console.log("Calendar data imported successfully");
                alert("Calendar data imported successfully!");
            } catch (error) {
                console.error("Failed to import calendar data:", error);
                alert("Failed to import calendar data. Please check the file format.");
            }
        };
        input.click();
    };

    const handleClear = () => {
        if (showConfirm) {
            clearAllData();
            setShowConfirm(false);
            console.log("All calendar data cleared");
            alert("All calendar data has been cleared");
        } else {
            setShowConfirm(true);
            setTimeout(() => setShowConfirm(false), 3000);
        }
    };

    const handleCopyJSON = () => {
        try {
            const jsonData = exportToJSON();
            navigator.clipboard.writeText(jsonData);
            console.log("Calendar JSON copied to clipboard");
            alert("Calendar JSON copied to clipboard!");
        } catch (error) {
            console.error("Failed to copy JSON:", error);
            alert("Failed to copy JSON");
        }
    };

    return (
        <div className="flex items-center gap-2">
            <button
                onClick={handleExport}
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-canvas-elevated hover:bg-white/10 text-text-primary transition-colors"
                title="Export calendar data as JSON"
            >
                <Download className="h-4 w-4" weight="bold" />
                Export
            </button>

            <button
                onClick={handleImport}
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-canvas-elevated hover:bg-white/10 text-text-primary transition-colors"
                title="Import calendar data from JSON"
            >
                <Upload className="h-4 w-4" weight="bold" />
                Import
            </button>

            <button
                onClick={handleCopyJSON}
                className="px-3 py-1.5 text-sm rounded-lg bg-canvas-elevated hover:bg-white/10 text-text-primary transition-colors"
                title="Copy calendar JSON to clipboard"
            >
                Copy JSON
            </button>

            <button
                onClick={handleClear}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    showConfirm
                        ? "bg-red-500 text-white hover:bg-red-600"
                        : "bg-canvas-elevated hover:bg-red-500/20 text-text-tertiary hover:text-red-400"
                }`}
                title={showConfirm ? "Click again to confirm" : "Clear all calendar data"}
            >
                <Trash className="h-4 w-4" weight="bold" />
                {showConfirm ? "Confirm Clear?" : "Clear"}
            </button>
        </div>
    );
}

/**
 * JSON Preview Component
 * Shows a formatted preview of the calendar JSON
 */
export function JSONPreview() {
    const exportToJSON = useTripStore((state) => state.exportToJSON);
    const [jsonData, setJsonData] = React.useState<string>("");
    const [isExpanded, setIsExpanded] = React.useState(false);

    React.useEffect(() => {
        const data = exportToJSON();
        setJsonData(data);
    }, [exportToJSON]);

    if (!isExpanded) {
        return (
            <button
                onClick={() => setIsExpanded(true)}
                className="text-sm text-text-tertiary hover:text-text-primary underline"
            >
                Show JSON Preview
            </button>
        );
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-text-primary">Calendar JSON Preview</h3>
                <button
                    onClick={() => setIsExpanded(false)}
                    className="text-sm text-text-tertiary hover:text-text-primary"
                >
                    Hide
                </button>
            </div>
            <pre className="p-4 rounded-lg bg-canvas-elevated text-xs text-text-secondary overflow-auto max-h-96 border border-white/10">
                {jsonData}
            </pre>
        </div>
    );
}
