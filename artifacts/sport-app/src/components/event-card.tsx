import { Event } from "@workspace/api-client-react/src/generated/api.schemas";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { MapPin, Users, Train, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { getSportColor, getSportBorder } from "@/lib/sport-colors";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: Event;
}

const LEVEL_COLORS: Record<string, string> = {
  "Начинающий": "bg-emerald-500/15 text-emerald-400",
  "Любитель": "bg-blue-500/15 text-blue-400",
  "Высокий уровень": "bg-[#D71E1B]/15 text-[#D71E1B]",
};

export function EventCard({ event }: EventCardProps) {
  let dateFormatted = "";
  try {
    dateFormatted = format(new Date(event.date), "d MMM", { locale: ru });
  } catch (e) {
    dateFormatted = event.date;
  }

  return (
    <Link href={`/event/${event.id}`} className="block">
      <div className={cn(
        "bg-[#252525] rounded-xl overflow-hidden border-l-4 p-4 shadow-sm hover:bg-[#2D2D2D] transition-colors mb-3",
        getSportBorder(event.activityType)
      )}>
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 pr-2">
            <h3 className="font-bold text-[#E8E8E8] text-base leading-tight mb-1.5">{event.title}</h3>
            <div className="flex items-center flex-wrap gap-2">
              <span className={cn(
                "text-xs px-2.5 py-0.5 rounded-full font-medium",
                getSportColor(event.activityType)
              )}>
                {event.activityType}
              </span>
              {event.level && (
                <span className={cn(
                  "text-xs px-2.5 py-0.5 rounded-full font-medium",
                  LEVEL_COLORS[event.level] ?? "bg-[#333]/60 text-[#999]"
                )}>
                  {event.level}
                </span>
              )}
              <span className="text-[#888888] text-xs font-medium">
                {dateFormatted} • {event.time}
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#555555] shrink-0 mt-1" />
        </div>

        <div className="space-y-1.5 mt-3">
          <div className="flex items-center text-sm text-[#AAAAAA]">
            <MapPin className="w-4 h-4 mr-2 text-[#666666] shrink-0" />
            <span className="truncate">{event.address}</span>
          </div>

          {(event.metroStation || event.walkingMinutes) && (
            <div className="flex items-center text-sm text-[#AAAAAA]">
              <Train className="w-4 h-4 mr-2 text-[#666666] shrink-0" />
              <span>
                {event.metroStation}
                {event.walkingMinutes ? ` (${event.walkingMinutes} мин)` : ''}
              </span>
            </div>
          )}

          <div className="flex items-center text-sm text-[#AAAAAA]">
            <Users className="w-4 h-4 mr-2 text-[#666666] shrink-0" />
            <span>
              {event.participantCount} {event.maxParticipants ? `/ ${event.maxParticipants}` : ''} участников
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
