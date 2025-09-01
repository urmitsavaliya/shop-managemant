
"use client"

import { useRef } from "react";
import { Button } from "@/components/ui/button"
import { Upload } from "lucide-react"
import { db } from "@/lib/db";
import { toast } from "sonner";

export function ImportDataButton() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    toast.info("Importing data...");
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') {
                throw new Error("File could not be read");
            }
            const data = JSON.parse(text);

            await db.transaction('rw', db.tables, async () => {
                // Clear existing data
                for (const table of db.tables) {
                    await table.clear();
                }
                // Import new data
                for (const tableName in data) {
                    if (db.table(tableName)) {
                        await db.table(tableName).bulkAdd(data[tableName]);
                    }
                }
            });
            toast.success("Data imported successfully! The page will now reload.");
            setTimeout(() => window.location.reload(), 2000);
        } catch(err) {
            console.error(err);
            toast.error("Failed to import data. Make sure the file is a valid backup.");
        }
    };
    reader.readAsText(file);
    
    // Reset file input
    if(event.target) {
        event.target.value = "";
    }
  };

  return (
    <>
      <input type="file" ref={fileInputRef} onChange={handleImport} accept="application/json" className="hidden" />
      <Button size="sm" variant="outline" className="gap-1" onClick={handleFileSelect}>
        <Upload className="h-3.5 w-3.5" />
        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
          Import Data
        </span>
      </Button>
    </>
  );
}

    