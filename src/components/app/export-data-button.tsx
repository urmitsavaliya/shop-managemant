
"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { saveAs } from "file-saver"
import { db } from "@/lib/db";
import { toast } from "sonner";

export function ExportDataButton() {
  const handleExport = async () => {
    toast.info("Exporting all data...");
    try {
        const allData: { [key: string]: any[] } = {};
        for (const table of db.tables) {
            allData[table.name] = await table.toArray();
        }
        const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
        saveAs(blob, `shop-manager-backup-${new Date().toISOString().split('T')[0]}.json`);
        toast.success("Data exported successfully");
    } catch(e) {
        console.error(e);
        toast.error("Failed to export data.");
    }
  };

  return (
    <Button size="sm" variant="outline" className="gap-1" onClick={handleExport}>
      <Download className="h-3.5 w-3.5" />
      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
        Export All Data
      </span>
    </Button>
  );
}

    