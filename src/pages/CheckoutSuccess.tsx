import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";

export const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/auth?purchase=success");
    }, 1200);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
      <div className="max-w-xl w-full text-center space-y-6">
        <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-3xl font-heading font-semibold text-foreground">You're all set!</h1>
          <p className="text-muted-foreground">
            Thank you for starting your partnership with West Levy Creative. A confirmation email is on its way.
            We'll reach out within one business day to schedule your kickoff session.
          </p>
          {sessionId && (
            <p className="text-xs text-muted-foreground">
              Reference ID: {sessionId}
            </p>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => navigate("/auth?purchase=success")} className="w-full sm:w-auto">
            Continue to sign up
          </Button>
          <Button variant="outline" onClick={() => navigate("/")} className="w-full sm:w-auto">
            Return home
          </Button>
        </div>
      </div>
    </main>
  );
};

export default CheckoutSuccess;
