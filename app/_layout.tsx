import { initializeServices } from "@/src/services/app";
import { Stack } from "expo-router";
import { useEffect } from "react";
import "../global.css";

export default function RootLayout() {

  useEffect(() => {
    initializeServices();
  }, []);

  return <Stack />;
}
