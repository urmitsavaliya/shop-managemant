"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { saveAs } from "file-saver"
import { db } from "@/lib/db";

export function ExportDataButton() {
  const handleExport = async () => {
    const allData: { [key: string]: any[] } = {};
    for (const table of db.tables) {
        allData[table.name] = await table.toArray();
    }
    const blob = new Blob([JSON.stringify(allData, null, 2)], { type: "application/json" });
    saveAs(blob, `shop-manager-backup-${new Date().toISOString().split('T')[0]}.json`);
  };

  return (
    <Button size="sm" variant="outline" className="gap-1" onClick={handleExport}>
      <Download className="h-3.5 w-3.5" />
      <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
        Export Data
      </span>
    </Button>
  );
}
