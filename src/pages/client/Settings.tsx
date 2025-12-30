import { NavLink } from "react-router-dom";

const Settings = () => {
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
        <h1 className="text-3xl font-heading font-semibold">Account Settings</h1>
        <p className="text-muted-foreground">Profile and preferences will appear here.</p>
      </div>
    </main>
  );
};

export default Settings;
