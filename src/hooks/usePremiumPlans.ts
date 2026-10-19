import { useEffect, useState } from "react";
import { DEFAULT_PLANS, getPremiumPlans, initializeRemoteConfig, Plan } from "../services/remoteConfig";

export function usePremiumPlans() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadPlans() {
            try {
                await initializeRemoteConfig();

                const remotePlans = getPremiumPlans();

                if (active) {
                    setPlans(remotePlans);
                }
            } catch (error) {
                console.error("[RemoteConfig] Failed to load plans:", error);

                if (active) {
                    setPlans(DEFAULT_PLANS);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadPlans();

        return () => {
            active = false;
        };
    }, []);

    return { plans, loading };
}