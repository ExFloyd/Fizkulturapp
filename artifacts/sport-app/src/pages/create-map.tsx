import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { ArrowLeft, Search, MapPin, Loader2, X } from "lucide-react";
import { useLocationStore, MOSCOW_DISTRICTS } from "@/lib/store";

declare const ymaps: any;

interface GeoResult {
  lat: number;
  lng: number;
  address: string;
  district: string;
}

function findDistrict(lat: number, lng: number): string {
  let closest = "Центральный";
  let minDist = Infinity;
  for (const [name, coords] of Object.entries(MOSCOW_DISTRICTS)) {
    const d = Math.hypot(coords.lat - lat, coords.lng - lng);
    if (d < minDist) { minDist = d; closest = name; }
  }
  return closest;
}

export default function CreateMap() {
  const [, navigate] = useLocation();
  const { setSelectedLocation } = useLocationStore();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const placemarkRef = useRef<any>(null);
  const searchControlRef = useRef<any>(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [selected, setSelected] = useState<GeoResult | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function initMap() {
      if (!mapContainerRef.current || mapRef.current) return;

      const map = new ymaps.Map(mapContainerRef.current, {
        center: [55.7522, 37.6156],
        zoom: 12,
        controls: ["zoomControl"],
      });

      mapRef.current = map;

      map.events.add("click", async (e: any) => {
        const coords: [number, number] = e.get("coords");
        placeMark(coords);
        await reverseGeocode(coords[0], coords[1]);
      });
    }

    if (typeof ymaps !== "undefined" && ymaps.ready) {
      ymaps.ready(initMap);
    } else {
      const interval = setInterval(() => {
        if (typeof ymaps !== "undefined" && ymaps.ready) {
          clearInterval(interval);
          ymaps.ready(initMap);
        }
      }, 200);
      return () => clearInterval(interval);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.destroy();
        mapRef.current = null;
        placemarkRef.current = null;
      }
    };
  }, []);

  function placeMark(coords: [number, number]) {
    const map = mapRef.current;
    if (!map) return;
    if (placemarkRef.current) {
      placemarkRef.current.geometry.setCoordinates(coords);
    } else {
      const pm = new ymaps.Placemark(coords, {}, {
        preset: "islands#redDotIcon",
        draggable: true,
      });
      pm.events.add("dragend", async () => {
        const c = pm.geometry.getCoordinates();
        await reverseGeocode(c[0], c[1]);
      });
      map.geoObjects.add(pm);
      placemarkRef.current = pm;
    }
    map.panTo(coords, { flying: true });
  }

  async function reverseGeocode(lat: number, lng: number) {
    try {
      const res = await ymaps.geocode([lat, lng], { results: 1 });
      const obj = res.geoObjects.get(0);
      const address = obj
        ? obj.getAddressLine()
        : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      const district = findDistrict(lat, lng);
      setSelected({ lat, lng, address, district });
      setQuery(address);
      setShowSuggestions(false);
    } catch {
      setSelected({ lat, lng, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, district: findDistrict(lat, lng) });
    }
  }

  const handleQueryChange = (v: string) => {
    setQuery(v);
    setSelected(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (v.trim().length < 3) { setSuggestions([]); setShowSuggestions(false); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await ymaps.suggest(v, { results: 6, boundedBy: [[55.14, 36.8], [56.02, 37.97]] });
        const values: string[] = res.map((r: any) => r.displayName || r.value);
        setSuggestions(values);
        setShowSuggestions(values.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  };

  const selectSuggestion = async (addr: string) => {
    setQuery(addr);
    setShowSuggestions(false);
    setSuggestions([]);
    setSearching(true);
    try {
      const res = await ymaps.geocode(addr, { results: 1 });
      const obj = res.geoObjects.get(0);
      if (obj) {
        const coords = obj.geometry.getCoordinates();
        const lat = coords[0];
        const lng = coords[1];
        placeMark([lat, lng]);
        const district = findDistrict(lat, lng);
        setSelected({ lat, lng, address: addr, district });
        mapRef.current?.setZoom(16, { smooth: true });
      }
    } catch {}
    finally { setSearching(false); }
  };

  const handleConfirm = () => {
    if (!selected) return;
    setSelectedLocation({
      lat: selected.lat,
      lng: selected.lng,
      address: selected.address,
      district: selected.district,
      metroStation: "",
      walkingMinutes: 0,
    });
    navigate("/create/details");
  };

  return (
    <Layout hideNav noPadding>
      <div className="relative w-full" style={{ height: "100dvh" }}>
        {/* Yandex Map container */}
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }} />

        {/* Top bar: back + search */}
        <div className="absolute top-0 left-0 right-0 z-[1000] p-3 pt-[calc(0.75rem+env(safe-area-inset-top))]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/")}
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
                  {suggestions.map((addr, i) => (
                    <button
                      key={i}
                      onClick={() => selectSuggestion(addr)}
                      className="flex items-start gap-2 w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-[#D71E1B] shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700 leading-tight">{addr}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hint */}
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
              <p className="text-sm text-[#E8E8E8] leading-tight line-clamp-2">{selected.address}</p>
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
