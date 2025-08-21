"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { saveAs } from "file-saver"

interface ExportDataButtonProps {
  data: any[];
  filename: string;
}

export function ExportDataButton({ data, filename }: ExportDataButtonProps) {
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    saveAs(blob, filename);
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
