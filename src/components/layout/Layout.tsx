import { ReactNode } from "react";
import { MegaMenu } from "../navigation/MegaMenu";
import { Footer } from "./Footer";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <MegaMenu />
      <main className="flex-1 pt-[73px]">
        {children}
      </main>
      <Footer />
    </div>
  );
}
