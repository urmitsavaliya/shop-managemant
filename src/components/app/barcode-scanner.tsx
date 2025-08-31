
"use client"

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
}

export function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [simulatedBarcode, setSimulatedBarcode] = useState("");

  const handleSimulateScan = () => {
    if (simulatedBarcode) {
        onScan(simulatedBarcode);
    } else {
        toast.error("No Barcode Entered", {
            description: "Please enter a barcode value to simulate scanning.",
        })
    }
  }

  useEffect(() => {
    const getCameraPermission = async () => {
      // Only run this logic in the browser
      if (typeof window !== 'undefined' && 'mediaDevices' in navigator) {
        try {
          // Check for permission without prompting immediately
          const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
          if (permission.state === 'granted') {
             const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
             setHasCameraPermission(true);
             if (videoRef.current) videoRef.current.srcObject = stream;
          } else {
            setHasCameraPermission(permission.state === 'granted');
          }

          permission.onchange = () => {
            setHasCameraPermission(permission.state === 'granted');
          };

        } catch (error) {
          console.error('Error checking camera permissions:', error);
          setHasCameraPermission(false);
        }
      } else {
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="space-y-4">
        <div className="relative w-full aspect-video bg-muted rounded-md overflow-hidden flex items-center justify-center">
            {hasCameraPermission ? (
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            ) : (
                 <Alert variant="destructive">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access in your browser to use the scanner. You can simulate scanning below.
                    </AlertDescription>
                </Alert>
            )}
             <div className="absolute inset-x-0 bottom-2 text-center p-2 bg-black/50 text-white text-xs">
                The camera is for presentation. Use the input below to simulate a scan.
            </div>
        </div>
        <div>
            <div className="flex w-full max-w-sm items-center space-x-2 mx-auto">
                <Input 
                    type="text" 
                    placeholder="Enter Barcode to Simulate" 
                    value={simulatedBarcode}
                    onChange={(e) => setSimulatedBarcode(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSimulateScan()}
                />
                <Button type="button" onClick={handleSimulateScan}>Scan</Button>
            </div>
        </div>
    </div>
  );
}
