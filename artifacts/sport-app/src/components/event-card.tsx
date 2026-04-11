import { Event } from "@workspace/api-client-react/src/generated/api.schemas";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { MapPin, Users, Train } from "lucide-react";
import { Link } from "wouter";
import { getSportColor, getSportBorder } from "@/lib/sport-colors";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: Event;
}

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
        "bg-[#131E2A] rounded-xl overflow-hidden border-l-4 p-4 shadow-sm hover:bg-[#1A2634] transition-colors mb-3",
        getSportBorder(event.activityType)
      )}>
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 pr-2">
            <h3 className="font-bold text-white text-lg leading-tight mb-1">{event.title}</h3>
            <div className="flex items-center flex-wrap gap-2 mt-2">
              <span className={cn(
                "text-xs px-2.5 py-0.5 rounded-full font-medium",
                getSportColor(event.activityType)
              )}>
                {event.activityType}
              </span>
              <span className="text-gray-400 text-sm font-medium">
                {dateFormatted} • {event.time}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-1.5 mt-3">
          <div className="flex items-center text-sm text-gray-300">
            <MapPin className="w-4 h-4 mr-2 text-gray-500 shrink-0" />
            <span className="truncate">{event.address}</span>
          </div>
          
          {(event.metroStation || event.walkingMinutes) && (
            <div className="flex items-center text-sm text-gray-300">
              <Train className="w-4 h-4 mr-2 text-gray-500 shrink-0" />
              <span>
                {event.metroStation}
                {event.walkingMinutes ? ` (${event.walkingMinutes} мин)` : ''}
              </span>
            </div>
          )}

          <div className="flex items-center text-sm text-gray-300">
            <Users className="w-4 h-4 mr-2 text-gray-500 shrink-0" />
            <span>
              {event.participantCount} {event.maxParticipants ? `/ ${event.maxParticipants}` : ''} участников
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
