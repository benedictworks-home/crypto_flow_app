import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { processPulse } from '@/services/connectivityService';
import { toast } from 'sonner';

export function ConnectivityMiner() {
  const { user, profile } = useAuth();
  const firstPulse = useRef(true);

  useEffect(() => {
    if (!user || !profile) return;

    const interval = setInterval(() => {
      if (navigator.onLine) {
        processPulse(user.uid);
        
        if (firstPulse.current) {
          toast.success("Node Active", {
            description: "Connectivity pulse detected. Mining is operational."
          });
          firstPulse.current = false;
        }
      }
    }, 60000); // Pulse every minute

    return () => clearInterval(interval);
  }, [user, profile]);

  return null; // Background worker
}
