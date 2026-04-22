import { useEffect, useRef, useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { getTelegramUser } from "@/lib/telegram";
import { useListEvents, useListActivityTypes } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Filter, X } from "lucide-react";
import { getSportColor } from "@/lib/sport-colors";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

// Add window type for ymaps
declare global {
  interface Window {
    ymaps: any;
  }
}

export default function MapView() {
  const user = getTelegramUser();
  const [, setLocation] = useLocation();
  const mapRef = useRef<HTMLDivElement>(null);
  const ymapRef = useRef<any>(null);
  
  const [showFilters, setShowFilters] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<string>("");

  const { data: events, isLoading } = useListEvents({ telegramUserId: user.id });
  const { data: activities } = useListActivityTypes();

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(e => {
      if (selectedActivity && e.activityType !== selectedActivity) return false;
      return true;
    });
  }, [events, selectedActivity]);

  useEffect(() => {
    if (!mapRef.current || isLoading) return;

    let map: any = null;

    try {
      if (window.ymaps) {
        window.ymaps.ready(() => {
          if (!mapRef.current) return;
          
          map = new window.ymaps.Map(mapRef.current, {
            center: [55.751244, 37.618423], // Moscow center
            zoom: 11,
            controls: ['zoomControl', 'geolocationControl']
          });
          ymapRef.current = map;

          updateMarkers(filteredEvents);
        });
      }
    } catch (e) {
      console.error("Yandex Maps error", e);
    }

    return () => {
      try {
        if (map) map.destroy();
      } catch (e) {}
    };
  }, [isLoading]); // Only re-init when loading finishes

  const updateMarkers = (currentEvents: any[]) => {
    if (!ymapRef.current || !window.ymaps) return;
    
    ymapRef.current.geoObjects.removeAll();

    currentEvents.forEach(event => {
      const placemark = new window.ymaps.Placemark([event.latitude, event.longitude], {
        balloonContent: `
          <div style="padding: 5px; min-width: 150px; color: #000;">
            <div style="font-weight: bold; margin-bottom: 5px;">${event.title}</div>
            <div style="font-size: 12px; margin-bottom: 5px;">${event.activityType}</div>
            <div style="font-size: 12px; margin-bottom: 8px;">${event.date} • ${event.time}</div>
            <button onclick="window.location.href='/event/${event.id}'" 
              style="width: 100%; padding: 6px; background: #2563EB; color: white; border: none; border-radius: 4px; cursor: pointer;">
              Подробнее
            </button>
          </div>
        `
      }, {
        preset: 'islands#blueSportIcon'
      });

      ymapRef.current.geoObjects.add(placemark);
    });

    if (currentEvents.length > 0) {
      ymapRef.current.setBounds(ymapRef.current.geoObjects.getBounds(), {
        checkZoomRange: true,
        zoomMargin: 30
      });
    }
  };

  useEffect(() => {
    updateMarkers(filteredEvents);
  }, [filteredEvents]);

  return (
    <Layout noPadding>
      <div className="relative w-full h-full">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#1E1E1E]">
            <Spinner size="lg" className="text-[#FBD25A]" />
          </div>
        )}
        <div ref={mapRef} className="w-full h-full" />

        <div className="absolute top-4 right-4 z-20">
          <button
            onClick={() => setShowFilters(true)}
            className="w-12 h-12 bg-[#D71E1B] rounded-full shadow-lg shadow-[#D71E1B]/40 flex items-center justify-center text-white relative"
          >
            <Filter className="w-5 h-5" />
            {selectedActivity && (
              <span className="absolute top-0 right-0 w-3 h-3 bg-[#FBD25A] rounded-full border-2 border-[#1E1E1E]"></span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-sm flex items-end">
            <div className="bg-[#1E1E1E] w-full rounded-t-3xl p-6 pb-24 animate-in slide-in-from-bottom border-t-2 border-[#D71E1B]">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <span className="block w-1 h-6 bg-[#D71E1B] rounded-full" />
                  <h2 className="text-xl font-bold text-[#E8E8E8]">Фильтры</h2>
                </div>
                <button onClick={() => setShowFilters(false)} className="w-8 h-8 rounded-full bg-[#252525] text-[#AAAAAA] flex items-center justify-center">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mb-6">
                <h3 className="text-sm text-[#888888] font-medium mb-3">Вид спорта</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedActivity("")}
                    className={cn(
                      "px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                      !selectedActivity
                        ? "bg-[#D71E1B] border-[#D71E1B] text-white"
                        : "bg-transparent border-[#3A3A3A] text-[#AAAAAA]"
                    )}
                  >
                    Все виды
                  </button>
                  {activities?.map(activity => (
                    <button
                      key={activity}
                      onClick={() => setSelectedActivity(activity)}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-colors border",
                        selectedActivity === activity
                          ? "bg-[#D71E1B] border-[#D71E1B] text-white"
                          : "bg-transparent border-[#3A3A3A] text-[#AAAAAA]"
                      )}
                    >
                      {activity}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setShowFilters(false)}
                className="w-full py-3.5 bg-[#D71E1B] hover:bg-[#B81815] text-white rounded-xl font-semibold transition-colors shadow-lg shadow-[#D71E1B]/30"
              >
                Показать ({filteredEvents.length})
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
