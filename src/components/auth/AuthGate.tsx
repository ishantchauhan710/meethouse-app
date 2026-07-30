import { useAuth } from "@/src/hooks/useAuth";
import { Redirect, usePathname } from "expo-router";
export function AuthGate({ children }: React.PropsWithChildren) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return null; // or <LoadingScreen />
  }

  const isAuthRoute = pathname.startsWith("/login");

  if (!user && !isAuthRoute) {
    return <Redirect href="/login" />;
  }

  if (user && isAuthRoute) {
    return <Redirect href="/" />;
  }

  return children;
}