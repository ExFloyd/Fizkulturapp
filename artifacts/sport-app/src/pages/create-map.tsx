import { useState } from "react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin, Train } from "lucide-react";
import { useLocationStore, MOSCOW_DISTRICTS } from "@/lib/store";
import { cn } from "@/lib/utils";

const DISTRICTS = Object.keys(MOSCOW_DISTRICTS);

export default function CreateMap() {
  const [, setLocation] = useLocation();
  const { setSelectedLocation } = useLocationStore();

  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [metro, setMetro] = useState("");
  const [walkMins, setWalkMins] = useState("");

  const isValid = address.trim().length >= 5 && district !== "";

  const handleNext = () => {
    const coords = MOSCOW_DISTRICTS[district] ?? { lat: 55.7522, lng: 37.6156 };
    setSelectedLocation({
      lat: coords.lat,
      lng: coords.lng,
      address: address.trim(),
      district,
      metroStation: metro.trim(),
      walkingMinutes: parseInt(walkMins) || 0,
    });
    setLocation("/create/details");
  };

  return (
    <Layout hideNav noPadding>
      <div className="flex flex-col min-h-screen bg-[#1E1E1E]">
        <div className="flex items-center p-4 border-b border-[#333333] bg-[#1E1E1E] pt-[calc(1rem+env(safe-area-inset-top))] sticky top-0 z-10">
          <button
            onClick={() => setLocation("/")}
            className="w-10 h-10 rounded-full bg-[#D71E1B] flex items-center justify-center text-white shadow-md shadow-[#D71E1B]/30"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-[#E8E8E8] flex-1 pl-3">Место события</h1>
        </div>

        <div className="flex-1 p-5 pb-28 space-y-5">
          <div>
            <label className="block text-xs text-[#AAAAAA] mb-1.5 font-medium">
              Адрес <span className="text-[#D71E1B]">*</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D71E1B]" />
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Напр. Лужники, главная арена"
                className="w-full bg-[#252525] border border-[#333333] rounded-xl pl-10 pr-4 py-3 text-[#E8E8E8] placeholder:text-[#555555] text-sm focus:outline-none focus:border-[#D71E1B] focus:ring-1 focus:ring-[#D71E1B] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#AAAAAA] mb-1.5 font-medium">
              Округ <span className="text-[#D71E1B]">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {DISTRICTS.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistrict(d)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors",
                    district === d
                      ? "bg-[#D71E1B] border-[#D71E1B] text-white"
                      : "bg-transparent border-[#3A3A3A] text-[#AAAAAA] hover:border-[#555555]"
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#AAAAAA] mb-1.5 font-medium">
              Ближайшее метро <span className="text-[#555555]">(необязательно)</span>
            </label>
            <div className="relative">
              <Train className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#666666]" />
              <input
                type="text"
                value={metro}
                onChange={e => setMetro(e.target.value)}
                placeholder="Напр. Спортивная"
                className="w-full bg-[#252525] border border-[#333333] rounded-xl pl-10 pr-4 py-3 text-[#E8E8E8] placeholder:text-[#555555] text-sm focus:outline-none focus:border-[#D71E1B] focus:ring-1 focus:ring-[#D71E1B] transition-colors"
              />
            </div>
          </div>

          {metro.trim() !== "" && (
            <div>
              <label className="block text-xs text-[#AAAAAA] mb-1.5 font-medium">
                Минут пешком от метро
              </label>
              <input
                type="number"
                value={walkMins}
                onChange={e => setWalkMins(e.target.value)}
                placeholder="5"
                min="1"
                max="60"
                className="w-full bg-[#252525] border border-[#333333] rounded-xl px-4 py-3 text-[#E8E8E8] placeholder:text-[#555555] text-sm focus:outline-none focus:border-[#D71E1B] focus:ring-1 focus:ring-[#D71E1B] transition-colors"
              />
            </div>
          )}
        </div>

        <div className="fixed bottom-0 left-0 w-full max-w-[430px] mx-auto p-4 bg-[#1E1E1E] border-t border-[#333333] pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <button
            onClick={handleNext}
            disabled={!isValid}
            className="w-full py-3.5 bg-[#D71E1B] hover:bg-[#B81815] disabled:bg-[#252525] disabled:text-[#555555] disabled:shadow-none text-white rounded-xl font-semibold transition-colors shadow-lg shadow-[#D71E1B]/30"
          >
            Далее
          </button>
        </div>
      </div>
    </Layout>
  );
}
