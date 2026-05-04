import { useState, useMemo, useRef, useEffect } from "react";
import { Layout } from "@/components/layout";
import { EventCard } from "@/components/event-card";
import { useListEvents, useListActivityTypes, useListDistricts } from "@workspace/api-client-react";
import { getTelegramUser } from "@/lib/telegram";
import { Spinner } from "@/components/ui/spinner";
import { ChevronDown, ChevronLeft, ChevronRight, Check, X, Calendar as CalendarIcon } from "lucide-react";
import { DayPicker, type DayButtonProps } from "react-day-picker";
import { format, isToday, isTomorrow, addDays } from "date-fns";
import { ru } from "date-fns/locale";
import { cn } from "@/lib/utils";

type FilterKey = "sport" | "district" | "date" | "level";

interface FilterDropdownProps {
  label: string;
  filterKey: FilterKey;
  options: string[];
  selected: string[];
  onToggle: (key: FilterKey, value: string) => void;
  specialContent?: React.ReactNode;
  hasValue: boolean;
}

function FilterDropdown({ label, filterKey, options, selected, onToggle, specialContent, hasValue }: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({});
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const openDropdown = () => {
    if (btnRef.current) {
      btnRef.current.scrollIntoView({ block: "nearest", inline: "nearest" });
      const r = btnRef.current.getBoundingClientRect();
      const minWidth = 180;
      const left = Math.min(r.left, window.innerWidth - minWidth - 8);
      setPanelStyle({ position: "fixed", top: r.bottom + 6, left, minWidth, zIndex: 9999 });
    }
    setOpen(o => !o);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        btnRef.current && !btnRef.current.contains(target) &&
        panelRef.current && !panelRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="shrink-0">
      <button
        ref={btnRef}
        onClick={openDropdown}
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap border",
          hasValue
            ? "border-[#D71E1B] text-[#D71E1B] bg-[#D71E1B]/10"
            : "border-[#3A3A3A] text-[#999999] bg-transparent hover:border-[#555555] hover:text-[#CCCCCC]"
        )}
      >
        <span>{label}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div ref={panelRef} style={panelStyle} className="bg-[#252525] border border-[#3A3A3A] rounded-xl shadow-xl overflow-hidden">
          {specialContent}
          {options.map(opt => (
            <button
              key={opt}
              onClick={() => onToggle(filterKey, opt)}
              className="flex items-center justify-between w-full px-4 py-2.5 text-sm text-[#E8E8E8] hover:bg-[#333333] transition-colors"
            >
              <span>{opt}</span>
              {selected.includes(opt) && <Check className="w-4 h-4 text-[#D71E1B]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const LEVEL_OPTIONS = ["Начинающий", "Любитель", "Высокий уровень"];

export default function Home() {
  const user = getTelegramUser();
  const [selectedSports, setSelectedSports] = useState<string[]>([]);
  const [selectedDistricts, setSelectedDistricts] = useState<string[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [calendarDate, setCalendarDate] = useState<Date | undefined>(undefined);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [pendingDate, setPendingDate] = useState<Date | undefined>(undefined);
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const dateDropdownRef = useRef<HTMLDivElement>(null);
  const dateBtnRef = useRef<HTMLButtonElement>(null);
  const [datePanelStyle, setDatePanelStyle] = useState<React.CSSProperties>({});

  const { data: events, isLoading: loadingEvents } = useListEvents({ telegramUserId: user.id });
  const { data: activities } = useListActivityTypes();
  const { data: districts } = useListDistricts();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        dateBtnRef.current && !dateBtnRef.current.contains(target) &&
        dateDropdownRef.current && !dateDropdownRef.current.contains(target)
      ) {
        setDateDropdownOpen(false);
        setCalendarModalOpen(false);
      }
    }
    if (dateDropdownOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dateDropdownOpen]);

  function toggleFilter(key: FilterKey, value: string) {
    if (key === "sport") {
      setSelectedSports(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    } else if (key === "district") {
      setSelectedDistricts(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    } else if (key === "level") {
      setSelectedLevels(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    } else if (key === "date") {
      setSelectedDates(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    }
  }

  function applyCalendarDate() {
    if (pendingDate) {
      const formatted = format(pendingDate, "yyyy-MM-dd");
      setCalendarDate(pendingDate);
      setSelectedDates(prev => {
        const withoutPrev = prev.filter(d => d !== "сегодня" && d !== "завтра" && !/^\d{4}-\d{2}-\d{2}$/.test(d));
        return [...withoutPrev, formatted];
      });
    }
    setCalendarModalOpen(false);
    setDateDropdownOpen(false);
  }

  function clearAllFilters() {
    setSelectedSports([]);
    setSelectedDistricts([]);
    setSelectedLevels([]);
    setSelectedDates([]);
    setCalendarDate(undefined);
  }

  const hasAnyFilter = selectedSports.length > 0 || selectedDistricts.length > 0 || selectedLevels.length > 0 || selectedDates.length > 0;

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    const today = format(new Date(), "yyyy-MM-dd");
    const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");

    return events.filter(e => {
      if (selectedSports.length > 0 && !selectedSports.includes(e.activityType)) return false;
      if (selectedDistricts.length > 0 && !selectedDistricts.includes(e.district)) return false;
      if (selectedLevels.length > 0) {
        if (!e.level || !selectedLevels.includes(e.level)) return false;
      }
      if (selectedDates.length > 0) {
        const matchesDate = selectedDates.some(d => {
          if (d === "сегодня") return e.date === today;
          if (d === "завтра") return e.date === tomorrow;
          return e.date === d;
        });
        if (!matchesDate) return false;
      }
      return true;
    });
  }, [events, selectedSports, selectedDistricts, selectedLevels, selectedDates]);

  const dateHasValue = selectedDates.length > 0;

  const dateSpecialContent = (
    <div>
      <button
        onClick={() => { toggleFilter("date", "сегодня"); setDateDropdownOpen(false); }}
        className="flex items-center justify-between w-full px-4 py-3 text-sm text-[#E8E8E8] hover:bg-[#333333] transition-colors"
      >
        <span>Сегодня</span>
        {selectedDates.includes("сегодня") && <Check className="w-4 h-4 text-[#D71E1B]" />}
      </button>
      <button
        onClick={() => { toggleFilter("date", "завтра"); setDateDropdownOpen(false); }}
        className="flex items-center justify-between w-full px-4 py-3 text-sm text-[#E8E8E8] hover:bg-[#333333] transition-colors"
      >
        <span>Завтра</span>
        {selectedDates.includes("завтра") && <Check className="w-4 h-4 text-[#D71E1B]" />}
      </button>
      <button
        onClick={() => { setPendingDate(calendarDate); setCalendarModalOpen(true); setDateDropdownOpen(false); }}
        className="flex items-center justify-between w-full px-4 py-3 text-sm text-[#E8E8E8] hover:bg-[#333333] transition-colors border-t border-[#3A3A3A]"
      >
        <span className="flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-[#D71E1B]" />
          {calendarDate ? format(calendarDate, "d MMMM", { locale: ru }) : "Выбрать дату"}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#666666] -rotate-90" />
      </button>
    </div>
  );

  return (
    <Layout>
      <div className="mb-5 text-center">
        <h1 className="text-2xl font-extrabold text-[#FBD25A] tracking-tight">Физкультура</h1>
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <span className="block w-6 h-[2px] bg-[#D71E1B] rounded-full" />
          <p className="text-[#666666] text-xs">Найди занятие рядом</p>
          <span className="block w-6 h-[2px] bg-[#D71E1B] rounded-full" />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-5 overflow-x-auto scrollbar-hide -mx-4 px-4">
        <FilterDropdown
          label="Вид спорта"
          filterKey="sport"
          options={activities ?? []}
          selected={selectedSports}
          onToggle={toggleFilter}
          hasValue={selectedSports.length > 0}
        />

        <FilterDropdown
          label="Район"
          filterKey="district"
          options={districts ?? []}
          selected={selectedDistricts}
          onToggle={toggleFilter}
          hasValue={selectedDistricts.length > 0}
        />

        <div className="shrink-0">
          <button
            ref={dateBtnRef}
            onClick={() => {
              if (dateBtnRef.current) {
                dateBtnRef.current.scrollIntoView({ block: "nearest", inline: "nearest" });
                const r = dateBtnRef.current.getBoundingClientRect();
                const minWidth = 210;
                const left = Math.min(r.left, window.innerWidth - minWidth - 8);
                setDatePanelStyle({ position: "fixed", top: r.bottom + 6, left, minWidth, zIndex: 9999 });
              }
              setDateDropdownOpen(o => !o);
            }}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap border",
              dateHasValue
                ? "border-[#D71E1B] text-[#D71E1B] bg-[#D71E1B]/10"
                : "border-[#3A3A3A] text-[#999999] bg-transparent hover:border-[#555555] hover:text-[#CCCCCC]"
            )}
          >
            <span>Дата</span>
            <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", dateDropdownOpen && "rotate-180")} />
          </button>
          {dateDropdownOpen && (
            <div ref={dateDropdownRef} style={datePanelStyle} className="bg-[#252525] border border-[#3A3A3A] rounded-xl shadow-xl overflow-hidden">
              {dateSpecialContent}
            </div>
          )}
        </div>

        <FilterDropdown
          label="Уровень"
          filterKey="level"
          options={LEVEL_OPTIONS}
          selected={selectedLevels}
          onToggle={toggleFilter}
          hasValue={selectedLevels.length > 0}
        />

        {hasAnyFilter && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#D71E1B] border border-[#D71E1B]/40 hover:bg-[#D71E1B]/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Сбросить
          </button>
        )}
      </div>

      {loadingEvents ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner size="lg" className="text-[#FBD25A]" />
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="space-y-1 pb-4">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center mt-10">
          <div className="w-16 h-16 bg-[#252525] rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl">🎾</span>
          </div>
          <h3 className="text-lg font-semibold text-[#E8E8E8] mb-2">Ничего не найдено</h3>
          <p className="text-[#666666] text-sm max-w-[250px]">
            Попробуйте изменить фильтры или создайте своё событие
          </p>
        </div>
      )}

      {calendarModalOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center px-4"
          style={{ background: "rgba(0,0,0,0.65)" }}
          onMouseDown={() => setCalendarModalOpen(false)}
        >
          <div
            className="w-full max-w-[340px] bg-[#252525] rounded-2xl overflow-hidden shadow-2xl"
            onMouseDown={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-[#333]">
              <h2 className="text-sm font-bold text-[#E8E8E8]">Выбрать дату</h2>
              <button
                onClick={() => setCalendarModalOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-[#333] text-[#AAAAAA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 pt-4 pb-2">
              <DayPicker
                mode="single"
                selected={pendingDate}
                onSelect={setPendingDate}
                month={calendarMonth}
                onMonthChange={setCalendarMonth}
                locale={ru}
                disabled={{ before: new Date() }}
                classNames={{
                  root: "w-full",
                  months: "w-full",
                  month: "w-full relative",
                  month_caption: "flex items-center mb-3 px-1 pr-20",
                  caption_label: "text-[#E8E8E8] text-sm font-semibold capitalize",
                  nav: "absolute top-0 right-1 flex items-center gap-1",
                  button_previous: "w-8 h-8 rounded-full bg-[#333] text-[#AAAAAA] hover:bg-[#3A3A3A] flex items-center justify-center transition-colors aria-disabled:opacity-30",
                  button_next: "w-8 h-8 rounded-full bg-[#333] text-[#AAAAAA] hover:bg-[#3A3A3A] flex items-center justify-center transition-colors aria-disabled:opacity-30",
                  month_grid: "w-full",
                  weekdays: "flex mb-1",
                  weekday: "flex-1 text-[#FBD25A] text-xs font-semibold text-center py-1",
                  weeks: "w-full",
                  week: "flex",
                  day: "flex-1 flex items-center justify-center p-0.5",
                  day_button: "w-full aspect-square rounded-xl text-sm transition-colors",
                }}
                components={{
                  DayButton: ({ day, modifiers, ...props }: DayButtonProps) => (
                    <button
                      {...props}
                      className={cn(
                        "w-full aspect-square rounded-xl text-sm transition-colors flex items-center justify-center",
                        modifiers.selected
                          ? "bg-[#D71E1B] text-white font-semibold"
                          : modifiers.today
                            ? "text-[#D71E1B] font-bold hover:bg-[#3A3A3A]"
                            : "text-[#E8E8E8] hover:bg-[#3A3A3A]",
                        (modifiers.outside || modifiers.disabled) && "opacity-25 pointer-events-none",
                      )}
                    />
                  ),
                  Chevron: ({ orientation }) =>
                    orientation === "left"
                      ? <ChevronLeft className="w-4 h-4" />
                      : <ChevronRight className="w-4 h-4" />,
                }}
              />
            </div>

            <div className="px-4 pt-2 pb-4">
              {pendingDate && (
                <p className="text-center text-xs text-[#888] mb-2">
                  {format(pendingDate, "d MMMM yyyy", { locale: ru })}
                </p>
              )}
              <button
                onClick={applyCalendarDate}
                disabled={!pendingDate}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all bg-[#D71E1B] text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Применить
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
