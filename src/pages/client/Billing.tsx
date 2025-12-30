import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const Billing = () => {
  const { user } = useAuth();

  const {
    data: subscription,
    isLoading: subLoading,
    isError: subError,
    refetch: refetchSub,
  } = useQuery({
    queryKey: ["subscription", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stripe_subscriptions")
        .select("*")
        .eq("user_id", user!.id)
        .in("status", ["active", "trialing"])
        .order("created_at", { ascending: false })
        .limit(1)
        .single();
      if (error) throw error;
      return data;
    },
  });

  const {
    data: payments,
    isLoading: paymentsLoading,
    isError: paymentsError,
    refetch: refetchPayments,
  } = useQuery({
    queryKey: ["payments", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("stripe_payments")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  const renderSubscription = () => {
    if (subLoading) {
      return <Skeleton className="h-32 w-full" />;
    }

    if (subError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load subscription.</p>
          <Button variant="outline" size="sm" onClick={() => refetchSub()}>
            Retry
          </Button>
        </Card>
      );
    }

    if (!subscription) {
      return (
        <Card className="p-6 space-y-2">
          <p className="text-sm font-semibold text-foreground">No active subscription</p>
          <p className="text-sm text-muted-foreground">Your plan details will appear here once active.</p>
        </Card>
      );
    }

    const price = subscription.amount_total ? subscription.amount_total / 100 : null;

    return (
      <Card className="p-6 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current Plan</p>
            <p className="text-2xl font-semibold text-foreground">{subscription.tier_id || "Plan"}</p>
          </div>
          <Badge variant="secondary" className="uppercase">
            {subscription.status}
          </Badge>
        </div>
        <div className="text-sm text-muted-foreground flex flex-wrap gap-4">
          <span>
            Next billing: {subscription.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : "—"}
          </span>
          <span>Price: {price ? `$${price.toFixed(2)}/mo` : "—"}</span>
        </div>
        <Button variant="outline" disabled>
          Manage Billing (coming soon)
        </Button>
      </Card>
    );
  };

  const renderPayments = () => {
    if (paymentsLoading) {
      return <Skeleton className="h-40 w-full" />;
    }

    if (paymentsError) {
      return (
        <Card className="p-4 space-y-3">
          <p className="text-sm text-destructive">Failed to load payments.</p>
          <Button variant="outline" size="sm" onClick={() => refetchPayments()}>
            Retry
          </Button>
        </Card>
      );
    }

    if (!payments?.length) {
      return (
        <Card className="p-6 text-center">
          <p className="text-sm font-semibold text-foreground">No payments yet</p>
          <p className="text-sm text-muted-foreground">Your payment history will appear here.</p>
        </Card>
      );
    }

    return (
      <Card className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="font-medium">
                  {new Date(payment.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">{payment.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  ${((payment.amount_total || 0) / 100).toFixed(2)}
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
        <h1 className="text-3xl font-heading font-semibold">Billing</h1>
        <p className="text-muted-foreground">Subscription details and invoices.</p>
      </div>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">{renderSubscription()}</div>
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Payment History</h2>
          {renderPayments()}
        </div>
      </section>
    </main>
  );
};

export default Billing;
