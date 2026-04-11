import { Layout } from "@/components/layout";
import { getTelegramUser } from "@/lib/telegram";
import { useGetUserEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/event-card";
import { Spinner } from "@/components/ui/spinner";
import { Calendar } from "lucide-react";
import { Link } from "wouter";

export default function MyEvents() {
  const user = getTelegramUser();
  const { data: events, isLoading } = useGetUserEvents(user.id);

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Мои события</h1>
        <p className="text-gray-400 text-sm">События, в которых вы участвуете</p>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" className="text-blue-500" />
        </div>
      ) : events && events.length > 0 ? (
        <div className="space-y-1 pb-4">
          {events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-10">
          <div className="w-16 h-16 bg-[#1F2937] rounded-full flex items-center justify-center mb-4 text-blue-500">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">У вас нет событий</h3>
          <p className="text-gray-400 text-sm mb-6 max-w-[250px]">
            Вы еще не присоединились ни к одному спортивному мероприятию.
          </p>
          <Link href="/" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full font-medium transition-colors">
            Найти события
          </Link>
        </div>
      )}
    </Layout>
  );
}
