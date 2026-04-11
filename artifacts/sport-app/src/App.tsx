import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { initTelegramApp } from "@/lib/telegram";

import Home from "@/pages/home";
import EventDetail from "@/pages/event-detail";
import MapView from "@/pages/map";
import CreateMap from "@/pages/create-map";
import CreateDetails from "@/pages/create-details";
import MyEvents from "@/pages/my-events";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/event/:id" component={EventDetail} />
      <Route path="/map" component={MapView} />
      <Route path="/create" component={CreateMap} />
      <Route path="/create/details" component={CreateDetails} />
      <Route path="/my-events" component={MyEvents} />
      <Route path="/profile" component={Profile} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    initTelegramApp();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
