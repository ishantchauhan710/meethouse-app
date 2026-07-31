import { useEffect, useState } from "react";
import {
  getCurrentLocation
} from "../services/location";
import { UserLocation } from "../types/location";

export function useCurrentLocation() {
  const [location, setLocation] =
    useState<UserLocation | null>(null);

  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);

    const current = await getCurrentLocation();

    setLocation(current);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  return {
    loading,
    location,
    refresh,
  };
}