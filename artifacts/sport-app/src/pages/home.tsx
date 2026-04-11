import { useState, useMemo } from "react";
import { Layout } from "@/components/layout";
import { EventCard } from "@/components/event-card";
import { useListEvents, useListActivityTypes, useListDistricts } from "@workspace/api-client-react";
import { getTelegramUser } from "@/lib/telegram";
import { Spinner } from "@/components/ui/spinner";

export default function Home() {
  const user = getTelegramUser();
  const [selectedActivity, setSelectedActivity] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");

  const { data: events, isLoading: loadingEvents } = useListEvents({ telegramUserId: user.id });
  const { data: activities } = useListActivityTypes();
  const { data: districts } = useListDistricts();

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(e => {
      if (selectedActivity && e.activityType !== selectedActivity) return false;
      if (selectedDistrict && e.district !== selectedDistrict) return false;
      return true;
    });
  }, [events, selectedActivity, selectedDistrict]);

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-white mb-1">SportMeet</h1>
        <p className="text-gray-400 text-sm">Найди спорт поблизости</p>
      </div>

      <div className="flex flex-col gap-3 mb-6">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedActivity("")}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              !selectedActivity ? "bg-blue-600 text-white" : "bg-[#1F2937] text-gray-300 hover:bg-[#374151]"
            }`}
          >
            Все виды
          </button>
          {activities?.map(activity => (
            <button
              key={activity}
              onClick={() => setSelectedActivity(activity)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedActivity === activity ? "bg-blue-600 text-white" : "bg-[#1F2937] text-gray-300 hover:bg-[#374151]"
              }`}
            >
              {activity}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedDistrict("")}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              !selectedDistrict ? "bg-blue-600 text-white" : "bg-[#1F2937] text-gray-300 hover:bg-[#374151]"
            }`}
          >
            Все районы
          </button>
          {districts?.map(district => (
            <button
              key={district}
              onClick={() => setSelectedDistrict(district)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedDistrict === district ? "bg-blue-600 text-white" : "bg-[#1F2937] text-gray-300 hover:bg-[#374151]"
              }`}
            >
              {district}
            </button>
          ))}
        </div>
      </div>

      {loadingEvents ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" className="text-blue-500" />
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="space-y-1 pb-4">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-10">
          <div className="w-16 h-16 bg-[#1F2937] rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl text-gray-500">🎾</span>
          </div>
          <h3 className="text-lg font-medium text-white mb-2">Ничего не найдено</h3>
          <p className="text-gray-400 text-sm max-w-[250px]">
            Попробуйте изменить фильтры или создайте свое событие
          </p>
        </div>
      )}
    </Layout>
  );
}
