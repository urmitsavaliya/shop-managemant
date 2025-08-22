
"use client"

import { useAppStore } from "@/store/app"
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from "react";
import { Loader } from "lucide-react";

export function AppLockProvider({ children }: { children: React.ReactNode }) {
    const { isLocked, setIsLocked } = useAppStore();
    const appSettings = useLiveQuery(() => db.settings.get('app'));
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if(appSettings === undefined) return; // Wait for settings to load

        const isLockEnabled = appSettings?.isAppLockEnabled ?? false;

        if(!isLockEnabled) {
            if(isLocked) setIsLocked(false); // Unlock if setting is disabled
            return;
        }

        if(isLocked && pathname !== '/auth/lock') {
            router.replace('/auth/lock');
        } else if (!isLocked && pathname === '/auth/lock') {
            router.replace('/dashboard');
        }

    }, [isLocked, appSettings, pathname, router, setIsLocked]);
    

    if (appSettings === undefined) {
         return (
            <div className="flex h-screen items-center justify-center">
                <Loader className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    if (appSettings.isAppLockEnabled && isLocked) {
        // Render nothing, lock page will be shown via router
        return null;
    }

    return <>{children}</>;
}
