import { Link, useLocation } from "wouter";
import { Home, Map, PlusCircle, CalendarDays, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const tabs = [
    { href: "/", label: "Главная", icon: Home },
    { href: "/map", label: "На карте", icon: Map },
    { href: "/create", label: "Создать", icon: PlusCircle, isProminent: true },
    { href: "/my-events", label: "Мои события", icon: CalendarDays },
    { href: "/profile", label: "Профиль", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 w-full max-w-[430px] mx-auto bg-[#0F1923] border-t border-[#1F2937] z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location === tab.href || (tab.href !== "/" && location.startsWith(tab.href));

          if (tab.isProminent) {
            return (
              <Link key={tab.href} href={tab.href} className="flex flex-col items-center justify-center relative -top-4 w-16">
                <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                  <Icon className="w-7 h-7" />
                </div>
              </Link>
            );
          }

          return (
            <Link key={tab.href} href={tab.href} className={cn(
              "flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors",
              isActive ? "text-blue-500" : "text-gray-400 hover:text-gray-300"
            )}>
              <Icon className={cn("w-5 h-5", isActive && "fill-blue-500/20")} />
              <span className="text-[10px] font-medium tracking-tight">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
