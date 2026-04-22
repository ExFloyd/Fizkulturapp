import { useEffect, useRef, useState } from "react";
import { Layout } from "@/components/layout";
import { getTelegramUser } from "@/lib/telegram";
import { useGetEvent, useJoinEvent, useLeaveEvent, getGetEventQueryKey, getGetUserEventsQueryKey, getListEventsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { MapPin, Users, Train, Clock, Calendar as CalendarIcon, ArrowLeft, CheckCircle2 } from "lucide-react";
import { getSportColor } from "@/lib/sport-colors";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

// Add window type for ymaps
declare global {
  interface Window {
    ymaps: any;
  }
}

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const eventId = parseInt(id || "0", 10);
  const user = getTelegramUser();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const mapRef = useRef<HTMLDivElement>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: event, isLoading } = useGetEvent(eventId, { telegramUserId: user.id }, {
    query: {
      enabled: !!eventId,
      queryKey: getGetEventQueryKey(eventId, { telegramUserId: user.id })
    }
  });

  const joinMutation = useJoinEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(eventId, { telegramUserId: user.id }) });
        queryClient.invalidateQueries({ queryKey: getGetUserEventsQueryKey(user.id) });
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey({ telegramUserId: user.id }) });
        setShowSuccess(true);
        setTimeout(() => {
          setLocation("/my-events");
        }, 1500);
      }
    }
  });

  const leaveMutation = useLeaveEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetEventQueryKey(eventId, { telegramUserId: user.id }) });
        queryClient.invalidateQueries({ queryKey: getGetUserEventsQueryKey(user.id) });
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey({ telegramUserId: user.id }) });
      }
    }
  });

  useEffect(() => {
    if (!event || !mapRef.current) return;

    let map: any = null;

    try {
      if (window.ymaps) {
        window.ymaps.ready(() => {
          map = new window.ymaps.Map(mapRef.current, {
            center: [event.latitude, event.longitude],
            zoom: 15,
            controls: ['zoomControl']
          });

          const placemark = new window.ymaps.Placemark([event.latitude, event.longitude], {
            balloonContent: event.title
          }, {
            preset: 'islands#blueSportIcon'
          });

          map.geoObjects.add(placemark);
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
  }, [event]);

  if (isLoading || !event) {
    return (
      <Layout hideNav noPadding>
        <div className="flex-1 flex items-center justify-center h-screen bg-[#1E1E1E]">
          <Spinner size="lg" className="text-[#FBD25A]" />
        </div>
      </Layout>
    );
  }

  let dateFormatted = "";
  try {
    dateFormatted = format(new Date(event.date), "d MMMM yyyy", { locale: ru });
  } catch (e) {
    dateFormatted = event.date;
  }

  const isCreator = event.createdByTelegramId === user.id;
  const isFull = event.maxParticipants && event.participantCount >= event.maxParticipants;
  const canJoin = !event.isJoined && !isCreator && !isFull;
  const canLeave = event.isJoined && !isCreator;

  const handleJoin = () => {
    if (canJoin) {
      joinMutation.mutate({
        id: event.id,
        data: {
          telegramUserId: user.id,
          telegramUsername: user.username,
          telegramFirstName: user.first_name
        }
      });
    }
  };

  const handleLeave = () => {
    if (canLeave) {
      leaveMutation.mutate({
        id: event.id,
        data: { telegramUserId: user.id }
      });
    }
  };

  if (showSuccess) {
    return (
      <Layout hideNav noPadding>
        <div className="flex-1 flex flex-col items-center justify-center h-screen bg-[#1E1E1E]">
          <div className="w-20 h-20 rounded-full bg-[#D71E1B] flex items-center justify-center mb-4 animate-in zoom-in shadow-lg shadow-[#D71E1B]/40">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-[#E8E8E8] mb-2">Вы успешно записаны!</h2>
          <p className="text-[#888888]">Перенаправление...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout hideNav noPadding>
      <div className="relative h-64 w-full bg-[#252525]">
        <div ref={mapRef} className="absolute inset-0 w-full h-full" />
        <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/70 to-transparent pt-[calc(1rem+env(safe-area-inset-top))]">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 rounded-full bg-[#D71E1B] flex items-center justify-center text-white shadow-lg shadow-[#D71E1B]/30"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute -bottom-5 right-5">
          <div className={cn(
            "px-4 py-1.5 rounded-full font-bold text-sm shadow-lg border-2 border-[#1E1E1E]",
            getSportColor(event.activityType)
          )}>
            {event.activityType}
          </div>
        </div>
      </div>

      <div className="flex-1 bg-[#1E1E1E] pt-8 px-5 pb-28">
        <h1 className="text-2xl font-extrabold text-[#E8E8E8] mb-4 leading-tight">{event.title}</h1>

        <div className="bg-[#252525] rounded-2xl p-4 mb-6 space-y-4 border border-[#333333] relative overflow-hidden">
          <div className="absolute top-0 left-0 bottom-0 w-1 bg-[#D71E1B]" />

          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-[#D71E1B]/15 border border-[#D71E1B]/30 flex items-center justify-center mr-3 shrink-0 text-[#D71E1B]">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#888888] mb-0.5">Дата</p>
              <p className="font-medium text-[#E8E8E8]">{dateFormatted}</p>
            </div>
          </div>

          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-[#D71E1B]/15 border border-[#D71E1B]/30 flex items-center justify-center mr-3 shrink-0 text-[#D71E1B]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#888888] mb-0.5">Время</p>
              <p className="font-medium text-[#E8E8E8]">{event.time}</p>
            </div>
          </div>

          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-[#D71E1B]/15 border border-[#D71E1B]/30 flex items-center justify-center mr-3 shrink-0 text-[#D71E1B]">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[#888888] mb-0.5">Место</p>
              <p className="font-medium text-[#E8E8E8] line-clamp-2">{event.address}</p>
            </div>
          </div>

          {(event.metroStation || event.walkingMinutes) && (
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-[#D71E1B]/15 border border-[#D71E1B]/30 flex items-center justify-center mr-3 shrink-0 text-[#D71E1B]">
                <Train className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-[#888888] mb-0.5">Метро</p>
                <p className="font-medium text-[#E8E8E8]">
                  {event.metroStation}
                  {event.walkingMinutes ? ` (${event.walkingMinutes} мин пешком)` : ''}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-[#D71E1B]/15 border border-[#D71E1B]/30 flex items-center justify-center mr-3 shrink-0 text-[#D71E1B]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#888888] mb-0.5">Участники</p>
              <p className="font-medium text-[#E8E8E8]">
                {event.participantCount} {event.maxParticipants ? `из ${event.maxParticipants}` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="block w-1 h-5 bg-[#D71E1B] rounded-full" />
            <h3 className="text-lg font-bold text-[#E8E8E8]">Описание</h3>
          </div>
          <p className="text-[#AAAAAA] leading-relaxed whitespace-pre-wrap">
            {event.description || "Организатор не добавил описание."}
          </p>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full max-w-[430px] mx-auto p-4 bg-[#1E1E1E] border-t border-[#333333] pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {isCreator ? (
          <button disabled className="w-full py-3.5 rounded-xl font-semibold bg-[#252525] border border-[#333333] text-[#888888]">
            Вы организатор
          </button>
        ) : event.isJoined ? (
          <button
            onClick={handleLeave}
            disabled={leaveMutation.isPending}
            className="w-full py-3.5 rounded-xl font-semibold bg-transparent border border-[#D71E1B] text-[#D71E1B] hover:bg-[#D71E1B]/10 transition-colors"
          >
            {leaveMutation.isPending ? "Отмена..." : "Не участвую"}
          </button>
        ) : isFull ? (
          <button disabled className="w-full py-3.5 rounded-xl font-semibold bg-[#252525] border border-[#333333] text-[#888888]">
            Мест нет
          </button>
        ) : (
          <button
            onClick={handleJoin}
            disabled={joinMutation.isPending}
            className="w-full py-3.5 rounded-xl font-semibold bg-[#D71E1B] hover:bg-[#B81815] text-white transition-colors shadow-lg shadow-[#D71E1B]/30 disabled:opacity-50"
          >
            {joinMutation.isPending ? "Запись..." : "Участвую"}
          </button>
        )}
      </div>
    </Layout>
  );
}
