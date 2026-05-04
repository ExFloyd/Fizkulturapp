import { useEffect, useRef, useState, useCallback } from "react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { ArrowLeft, Search, MapPin, Loader2, X } from "lucide-react";
import { useLocationStore, MOSCOW_DISTRICTS } from "@/lib/store";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icons for Vite bundler
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const RED_ICON = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    road?: string;
    suburb?: string;
    city_district?: string;
    state_district?: string;
  };
}

function getDistrict(result: NominatimResult): string {
  const addr = result.address;
  if (addr?.city_district) return addr.city_district;
  if (addr?.state_district) return addr.state_district;
  if (addr?.suburb) return addr.suburb;
  // Fallback: find nearest Moscow district by coords
  const lat = parseFloat(result.lat);
  const lng = parseFloat(result.lon);
  let closest = "Центральный";
  let minDist = Infinity;
  for (const [name, coords] of Object.entries(MOSCOW_DISTRICTS)) {
    const d = Math.hypot(coords.lat - lat, coords.lng - lng);
    if (d < minDist) { minDist = d; closest = name; }
  }
  return closest;
}

export default function CreateMap() {
  const [, setLocation] = useLocation();
  const { setSelectedLocation } = useLocationStore();

  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<NominatimResult | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Init map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    const map = L.map(mapRef.current, {
      center: [55.7522, 37.6156],
      zoom: 12,
      zoomControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "bottomright" }).addTo(map);

    map.on("click", async (e) => {
      const { lat, lng } = e.latlng;
      placeMarker(map, lat, lng);
      // Reverse geocode
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=ru`
        );
        const data: NominatimResult = await res.json();
        setSelected(data);
        setQuery(data.display_name.split(",").slice(0, 3).join(","));
        setShowSuggestions(false);
      } catch {
        setSelected({ place_id: 0, display_name: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat: String(lat), lon: String(lng) });
      }
    });

    leafletMap.current = map;

    return () => {
      map.remove();
      leafletMap.current = null;
    };
  }, []);

  function placeMarker(map: L.Map, lat: number, lng: number) {
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], { icon: RED_ICON, draggable: true }).addTo(map);
      markerRef.current.on("dragend", async () => {
        const pos = markerRef.current!.getLatLng();
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${pos.lat}&lon=${pos.lng}&format=json&accept-language=ru`
          );
          const data: NominatimResult = await res.json();
          setSelected(data);
          setQuery(data.display_name.split(",").slice(0, 3).join(","));
        } catch {}
      });
    }
  }

  // Debounced search
  const search = useCallback((value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 3) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&countrycodes=ru&format=json&limit=5&accept-language=ru&addressdetails=1`
        );
        const data: NominatimResult[] = await res.json();
        setSuggestions(data);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 500);
  }, []);

  const handleQueryChange = (v: string) => {
    setQuery(v);
    search(v);
    if (selected) setSelected(null);
  };

  const selectSuggestion = (item: NominatimResult) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);
    setSelected(item);
    setQuery(item.display_name.split(",").slice(0, 3).join(","));
    setShowSuggestions(false);
    setSuggestions([]);
    if (leafletMap.current) {
      leafletMap.current.flyTo([lat, lng], 16, { duration: 1 });
      placeMarker(leafletMap.current, lat, lng);
    }
  };

  const handleConfirm = () => {
    if (!selected) return;
    const lat = parseFloat(selected.lat);
    const lng = parseFloat(selected.lon);
    const shortAddress = selected.display_name.split(",").slice(0, 3).join(",").trim();
    const district = getDistrict(selected);
    setSelectedLocation({
      lat,
      lng,
      address: shortAddress,
      district,
      metroStation: "",
      walkingMinutes: 0,
    });
    setLocation("/create/details");
  };

  return (
    <Layout hideNav noPadding>
      <div className="relative w-full" style={{ height: "100dvh" }}>
        {/* Map */}
        <div ref={mapRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }} />

        {/* Top: back + search */}
        <div className="absolute top-0 left-0 right-0 z-[1000] p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLocation("/")}
              className="w-10 h-10 shrink-0 rounded-full bg-[#D71E1B] flex items-center justify-center text-white shadow-lg shadow-[#D71E1B]/40"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 relative">
              <div className="flex items-center bg-white rounded-xl shadow-lg px-3 py-2.5 gap-2">
                {searching ? (
                  <Loader2 className="w-4 h-4 text-[#D71E1B] animate-spin shrink-0" />
                ) : (
                  <Search className="w-4 h-4 text-[#999] shrink-0" />
                )}
                <input
                  type="text"
                  value={query}
                  onChange={e => handleQueryChange(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                  placeholder="Введите адрес..."
                  className="flex-1 text-sm text-gray-800 placeholder:text-gray-400 outline-none bg-transparent"
                />
                {query && (
                  <button onClick={() => { setQuery(""); setSuggestions([]); setSelected(null); setShowSuggestions(false); }}>
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                )}
              </div>

              {/* Suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                  {suggestions.map(item => (
                    <button
                      key={item.place_id}
                      onClick={() => selectSuggestion(item)}
                      className="flex items-start gap-2 w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-[#D71E1B] shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700 leading-tight line-clamp-2">
                        {item.display_name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hint when nothing selected */}
        {!selected && (
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
            <div className="bg-[#1E1E1E]/90 text-white text-sm px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
              Найдите адрес или нажмите на карту
            </div>
          </div>
        )}

        {/* Bottom confirm panel */}
        <div className="absolute bottom-0 left-0 right-0 z-[1000] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] bg-[#1E1E1E] border-t border-[#333333]">
          {selected && (
            <div className="flex items-start gap-2 mb-3">
              <MapPin className="w-4 h-4 text-[#D71E1B] shrink-0 mt-0.5" />
              <p className="text-sm text-[#E8E8E8] leading-tight line-clamp-2">
                {selected.display_name.split(",").slice(0, 4).join(",")}
              </p>
            </div>
          )}
          <button
            onClick={handleConfirm}
            disabled={!selected}
            className="w-full py-3.5 bg-[#D71E1B] hover:bg-[#B81815] disabled:bg-[#252525] disabled:text-[#555555] disabled:shadow-none text-white rounded-xl font-semibold transition-colors shadow-lg shadow-[#D71E1B]/30"
          >
            Выбрать это место
          </button>
        </div>
      </div>
    </Layout>
  );
}
