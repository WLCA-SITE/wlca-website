import { NavLink, useParams } from "react-router-dom";

const CampaignDetail = () => {
  const { id } = useParams();
  return (
    <main className="container-custom py-10 space-y-6">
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
      <h1 className="text-3xl font-heading font-semibold">Campaign {id}</h1>
      <p className="text-muted-foreground">Campaign details and milestones will appear here.</p>
    </main>
  );
};

export default CampaignDetail;
