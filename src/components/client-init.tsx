"use client"

import { useEffect } from 'react';
import { initializeFirebase } from '@/lib/firebase';

// This component can be used for any client-side only initializations.
// For example, restoring state from localStorage, initializing libraries, etc.
export default function ClientInit() {
  useEffect(() => {
    // Client-side initialization code goes here.
    initializeFirebase();
  }, []);

  return null;
}
