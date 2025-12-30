import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, CheckCircle2 } from "lucide-react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const AlaCarte = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const {
    data: services,
    isLoading: servicesLoading,
    isError: servicesError,
    refetch: refetchServices,
  } = useQuery({
    queryKey: ["ala-carte-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ala_carte_services")
        .select("*")
        .eq("is_active", true)
        .order("price_amount", { ascending: true });

      if (error) throw error;
      return data || [];
    },
  });

  const {
    data: purchases,
    isLoading: purchasesLoading,
    isError: purchasesError,
    refetch: refetchPurchases,
  } = useQuery({
    queryKey: ["ala-carte-purchases", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ala_carte_purchases")
        .select("*, service:ala_carte_services(*)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });

  const handlePurchase = async (service: any) => {
    if (!user) return;
    setPurchasingId(service.id);
    setPurchaseError(null);

    try {
      const { data: purchase, error } = await supabase
        .from("ala_carte_purchases")
        .insert({
          user_id: user.id,
          service_id: service.id,
          amount_paid: service.price_amount,
          currency: service.currency,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      const response = await fetch(`${SUPABASE_URL}/functions/v1/create-ala-carte-checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          priceId: service.stripe_price_id,
          purchaseId: purchase.id,
          successUrl: `${window.location.origin}/client/ala-carte?success=true`,
          cancelUrl: `${window.location.origin}/client/ala-carte`,
        }),
      });

      const { url } = await response.json();
      if (!url) throw new Error("Checkout URL unavailable");
      window.location.href = url;
    } catch (err: any) {
      setPurchaseError(err.message || "Unable to start checkout. Please try again.");
      toast({
        title: "Purchase failed",
        description: "Please retry or contact support.",
        variant: "destructive",
      });
    } finally {
      setPurchasingId(null);
    }
  };

  const renderServices = () => {
    if (servicesLoading) {
      return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, idx) => (
            <Card key={idx} className="p-4 space-y-3">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-10 w-full" />
            </Card>
          ))}
        </div>
      );
    }

    if (servicesError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load services.</p>
          <Button variant="outline" size="sm" onClick={() => refetchServices()}>
            Retry
          </Button>
        </Card>
      );
    }

    if (!services?.length) {
      return (
        <Card className="p-6 text-center">
          <p className="text-sm font-semibold text-foreground">No services available</p>
          <p className="text-sm text-muted-foreground">Check back soon for new offerings.</p>
        </Card>
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Card key={service.id} className="p-4 space-y-3 flex flex-col">
            <div className="flex-1 space-y-2">
              <h3 className="text-lg font-semibold text-foreground">{service.name}</h3>
              <p className="text-sm text-muted-foreground">{service.description}</p>
            </div>
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-foreground">
                  ${(service.price_amount / 100).toFixed(2)}
                </span>
                <span className="text-sm text-muted-foreground">one-time</span>
              </div>
              <Button
                className="w-full"
                onClick={() => handlePurchase(service)}
                disabled={purchasingId === service.id}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {purchasingId === service.id ? "Processing..." : "Purchase"}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const renderPurchases = () => {
    if (purchasesLoading) {
      return <Skeleton className="h-40 w-full" />;
    }

    if (purchasesError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load purchase history.</p>
          <Button variant="outline" size="sm" onClick={() => refetchPurchases()}>
            Retry
          </Button>
        </Card>
      );
    }

    if (!purchases?.length) {
      return (
        <Card className="p-6 text-center">
          <p className="text-sm font-semibold text-foreground">No purchases yet</p>
          <p className="text-sm text-muted-foreground">
            Your purchase history will appear here.
          </p>
        </Card>
      );
    }

    return (
      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {purchases.map((purchase) => (
              <TableRow key={purchase.id}>
                <TableCell className="font-medium">
                  {purchase.service?.name || "Unknown Service"}
                </TableCell>
                <TableCell>{new Date(purchase.created_at).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Badge
                    variant={purchase.status === "completed" ? "default" : "secondary"}
                    className="capitalize"
                  >
                    {purchase.status === "completed" && (
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                    )}
                    {purchase.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  ${((purchase.amount_paid || 0) / 100).toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    );
  };

  return (
    <main className="container-custom py-10 space-y-8">
      <nav className="flex gap-4 border-b pb-3">
        <NavLink to="/client/dashboard" className="text-sm font-medium">
          Dashboard
        </NavLink>
        <NavLink to="/client/billing" className="text-sm font-medium">
          Billing
        </NavLink>
        <NavLink to="/client/ala-carte" className="text-sm font-medium">
          Services
        </NavLink>
        <NavLink to="/client/settings" className="text-sm font-medium">
          Settings
        </NavLink>
      </nav>

      <div className="space-y-2">
        <h1 className="text-3xl font-heading font-semibold">Ala Carte Services</h1>
        <p className="text-muted-foreground">
          One-time services and add-ons to enhance your campaigns.
        </p>
      </div>

      {purchaseError && <p className="text-sm text-destructive">{purchaseError}</p>}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Available Services</h2>
        {renderServices()}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Purchase History</h2>
        {renderPurchases()}
      </section>
    </main>
  );
};

export default AlaCarte;
