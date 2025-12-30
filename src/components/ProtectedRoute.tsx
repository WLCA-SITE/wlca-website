import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: string[];
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();

  const roleLoading = loading || (requireRole && user && userRole === null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }

    if (!roleLoading && user && requireRole && !requireRole.includes(userRole || "")) {
      if (userRole === "partner") {
        navigate("/client/dashboard");
      } else {
        navigate("/portal");
      }
    }
  }, [user, userRole, loading, roleLoading, requireRole, navigate]);

  if (roleLoading) {
    return <div className="p-6 text-center text-muted-foreground">Loading...</div>;
  }

  return <>{children}</>;
}
