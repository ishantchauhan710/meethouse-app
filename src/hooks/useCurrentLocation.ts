import { useEffect, useRef, useState } from "react";

import { locationService } from "../services";
import { LocationWatcher } from "../services/location";
import { LocationData } from "../types/app";

type LocationCallback = (
  location: LocationData
) => void | Promise<void>;

export function useCurrentLocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(true);

  const subscription = useRef<LocationWatcher | null>(null);

  async function refreshLocation(callback?: LocationCallback) {

    setLoading(true);

    const current = await locationService.getCurrentLocation();

    setLocation(current);

    if (current) {
      await callback?.(current);
    }

    setLoading(false);
  }

  async function watchByDistance(
    distance: number,
    callback?: LocationCallback
  ) {

    subscription.current =
      await locationService.watchLocationByDistance(
        distance,
        async (location) => {
  

          setLocation(location);

          await callback?.(location);
        }
      );
  }

  async function watchByTime(
    seconds: number,
    callback?: LocationCallback
  ) {

    subscription.current =
      await locationService.watchLocationByTime(
        seconds,
        async (location) => {

          setLocation(location);

          await callback?.(location);
        }
      );
  }

  function stopWatching() {
    if (!subscription.current) {
      return;
    }

    locationService.stopLocationWatcher();
  }

  useEffect(() => {
    refreshLocation();

    return () => {
      stopWatching();
    };
  }, []);

  return {
    loading,
    location,
    refreshLocation,
    watchByDistance,
    watchByTime,
    stopWatching,
  };
}