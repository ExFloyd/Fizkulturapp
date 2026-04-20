import { ReactNode } from "react";
import { BottomNav } from "./bottom-nav";

interface LayoutProps {
  children: ReactNode;
  hideNav?: boolean;
  noPadding?: boolean;
}

export function Layout({ children, hideNav = false, noPadding = false }: LayoutProps) {
  return (
    <div className="w-full max-w-[430px] mx-auto min-h-[100dvh] bg-[#1E1E1E] text-[#E8E8E8] shadow-2xl relative overflow-hidden flex flex-col">
      <main className={`flex-1 flex flex-col w-full h-full relative ${!hideNav ? "pb-[calc(4rem+env(safe-area-inset-bottom))]" : ""} ${!noPadding ? "p-4" : ""}`}>
        {children}
      </main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
