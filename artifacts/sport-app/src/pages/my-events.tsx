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
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-extrabold text-[#FBD25A] tracking-tight">Мои события</h1>
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <span className="block w-6 h-[2px] bg-[#D71E1B] rounded-full" />
          <p className="text-[#666666] text-xs">Где тебя ждут</p>
          <span className="block w-6 h-[2px] bg-[#D71E1B] rounded-full" />
        </div>
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" className="text-[#FBD25A]" />
        </div>
      ) : events && events.length > 0 ? (
        <div className="space-y-1 pb-4">
          {events.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-10">
          <div className="w-16 h-16 bg-[#D71E1B]/15 rounded-full flex items-center justify-center mb-4 text-[#D71E1B] border border-[#D71E1B]/30">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-[#E8E8E8] mb-2">У вас нет событий</h3>
          <p className="text-[#666666] text-sm mb-6 max-w-[250px]">
            Вы ещё не присоединились ни к одному спортивному мероприятию.
          </p>
          <Link href="/" className="bg-[#D71E1B] hover:bg-[#B81815] text-white px-6 py-2.5 rounded-full font-semibold transition-colors">
            Найти события
          </Link>
        </div>
      )}
    </Layout>
  );
}
