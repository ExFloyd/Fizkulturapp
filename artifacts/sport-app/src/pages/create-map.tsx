import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin } from "lucide-react";
import { useLocationStore } from "@/lib/store";

// Add window type for ymaps
declare global {
  interface Window {
    ymaps: any;
  }
}

export default function CreateMap() {
  const [, setLocation] = useLocation();
  const mapRef = useRef<HTMLDivElement>(null);
  const ymapRef = useRef<any>(null);
  const placemarkRef = useRef<any>(null);
  const { selectedLocation, setSelectedLocation } = useLocationStore();
  const [hasLocation, setHasLocation] = useState(!!selectedLocation);

  useEffect(() => {
    if (!mapRef.current) return;

    let map: any = null;

    try {
      if (window.ymaps) {
        window.ymaps.ready(() => {
          if (!mapRef.current) return;
          
          const center = selectedLocation 
            ? [selectedLocation.lat, selectedLocation.lng] 
            : [55.751244, 37.618423]; // Moscow center

          map = new window.ymaps.Map(mapRef.current, {
            center,
            zoom: selectedLocation ? 15 : 11,
            controls: ['zoomControl', 'geolocationControl', 'searchControl']
          });
          ymapRef.current = map;

          if (selectedLocation) {
            placemarkRef.current = new window.ymaps.Placemark([selectedLocation.lat, selectedLocation.lng], {}, {
              preset: 'islands#redSportIcon',
              draggable: true
            });
            map.geoObjects.add(placemarkRef.current);
            
            placemarkRef.current.events.add('dragend', (e: any) => {
              const coords = placemarkRef.current.geometry.getCoordinates();
              setSelectedLocation({ lat: coords[0], lng: coords[1] });
            });
          }

          map.events.add('click', (e: any) => {
            const coords = e.get('coords');
            
            if (placemarkRef.current) {
              placemarkRef.current.geometry.setCoordinates(coords);
            } else {
              placemarkRef.current = new window.ymaps.Placemark(coords, {}, {
                preset: 'islands#redSportIcon',
                draggable: true
              });
              map.geoObjects.add(placemarkRef.current);
              
              placemarkRef.current.events.add('dragend', (ev: any) => {
                const newCoords = placemarkRef.current.geometry.getCoordinates();
                setSelectedLocation({ lat: newCoords[0], lng: newCoords[1] });
              });
            }
            
            setSelectedLocation({ lat: coords[0], lng: coords[1] });
            setHasLocation(true);
          });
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
  }, []);

  return (
    <Layout hideNav noPadding>
      <div className="relative w-full h-full flex flex-col bg-[#1E1E1E]">
        <div className="absolute top-0 left-0 w-full p-4 z-20 bg-gradient-to-b from-black/80 to-transparent flex items-center pt-[calc(1rem+env(safe-area-inset-top))]">
          <button
            onClick={() => setLocation("/")}
            className="w-10 h-10 rounded-full bg-[#D71E1B] flex items-center justify-center text-white shadow-md shadow-[#D71E1B]/30"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 text-center pr-10">
            <h1 className="text-lg font-bold text-white drop-shadow-md">Где пройдёт событие?</h1>
          </div>
        </div>

        <div className="flex-1 relative">
          <div ref={mapRef} className="absolute inset-0 w-full h-full" />

          {!hasLocation && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="bg-[#D71E1B] text-white px-4 py-2 rounded-lg shadow-lg animate-bounce font-medium text-sm">
                Нажмите на карту, чтобы выбрать место
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#1E1E1E] border-t border-[#333333] pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center mb-4 text-[#AAAAAA]">
            <MapPin className="w-5 h-5 text-[#D71E1B] mr-2" />
            <p className="text-sm font-medium flex-1 truncate">
              {hasLocation ? "Место выбрано" : "Место не выбрано"}
            </p>
          </div>
          <button
            onClick={() => setLocation("/create/details")}
            disabled={!hasLocation}
            className="w-full py-3.5 bg-[#D71E1B] hover:bg-[#B81815] disabled:bg-[#252525] disabled:text-[#666666] disabled:shadow-none text-white rounded-xl font-semibold transition-colors shadow-lg shadow-[#D71E1B]/30"
          >
            Далее
          </button>
        </div>
      </div>
    </Layout>
  );
}
