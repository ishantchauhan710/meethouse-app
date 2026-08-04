import { useEffect, useState } from "react";
import {
  getCurrentLocation
} from "../services/location";
import { LocationData } from "../types/app";

export function useCurrentLocation() {
  const [location, setLocation] =
    useState<LocationData | null>(null);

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