import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const CheckoutCancel = () => {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-6 py-12">
      <div className="max-w-xl w-full text-center space-y-6">
        <Ban className="w-14 h-14 text-destructive mx-auto" />
        <div className="space-y-2">
          <h1 className="text-3xl font-heading font-semibold text-foreground">Checkout canceled</h1>
          <p className="text-muted-foreground">
            No worries—your card has not been charged. You can pick a different partnership tier or contact us if you
            need help finalizing your plan.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => navigate("/services")} className="w-full sm:w-auto">
            Choose a plan
          </Button>
          <Button variant="outline" onClick={() => navigate("/contact")} className="w-full sm:w-auto">
            Contact us
          </Button>
        </div>
      </div>
    </main>
  );
};

export default CheckoutCancel;
