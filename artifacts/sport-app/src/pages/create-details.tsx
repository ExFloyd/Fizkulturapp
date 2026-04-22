import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useLocationStore } from "@/lib/store";
import { getTelegramUser } from "@/lib/telegram";
import { useCreateEvent, getListEventsQueryKey, getGetUserEventsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Add window type for ymaps
declare global {
  interface Window {
    ymaps: any;
  }
}

const formSchema = z.object({
  title: z.string().min(3, "Минимум 3 символа"),
  activityType: z.string().min(2, "Укажите вид спорта"),
  description: z.string().min(0),
  date: z.string().min(1, "Укажите дату"),
  time: z.string().min(1, "Укажите время"),
  maxParticipants: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateDetails() {
  const [, setLocation] = useLocation();
  const { selectedLocation, setSelectedLocation } = useLocationStore();
  const user = getTelegramUser();
  const queryClient = useQueryClient();
  const [addressDetails, setAddressDetails] = useState({
    address: "Определение адреса...",
    district: "Москва",
    metroStation: "",
    walkingMinutes: 0
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      activityType: "",
      description: "",
      date: new Date().toISOString().split('T')[0],
      time: "18:00",
      maxParticipants: "",
    }
  });

  const createMutation = useCreateEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetUserEventsQueryKey(user.id) });
        setSelectedLocation(null);
        setLocation("/");
      }
    }
  });

  useEffect(() => {
    if (!selectedLocation) {
      setLocation("/create");
      return;
    }

    // Geocode to get address
    try {
      if (window.ymaps) {
        window.ymaps.ready(() => {
          window.ymaps.geocode([selectedLocation.lat, selectedLocation.lng]).then((res: any) => {
            const firstGeoObject = res.geoObjects.get(0);
            if (firstGeoObject) {
              const address = firstGeoObject.getAddressLine();
              const properties = firstGeoObject.properties.getAll();
              
              let district = "Москва";
              // Very basic heuristic for district
              if (address.includes("район")) {
                const parts = address.split(",");
                const districtPart = parts.find((p: string) => p.includes("район"));
                if (districtPart) district = districtPart.trim();
              }

              // Geocode for nearest metro
              window.ymaps.geocode([selectedLocation.lat, selectedLocation.lng], {
                kind: 'metro',
                results: 1
              }).then((metroRes: any) => {
                const metroObject = metroRes.geoObjects.get(0);
                let metro = "";
                let mins = 0;
                
                if (metroObject) {
                  metro = metroObject.getName();
                  // Fake calculation for walking minutes based on distance
                  const coords1 = [selectedLocation.lat, selectedLocation.lng];
                  const coords2 = metroObject.geometry.getCoordinates();
                  const distance = window.ymaps.coordSystem.geo.getDistance(coords1, coords2); // meters
                  mins = Math.max(1, Math.round(distance / 80)); // ~80m per min walk
                }

                setAddressDetails({
                  address,
                  district,
                  metroStation: metro,
                  walkingMinutes: mins
                });
              });
            }
          });
        });
      }
    } catch (e) {
      console.error(e);
      setAddressDetails({
        ...addressDetails,
        address: `${selectedLocation.lat.toFixed(4)}, ${selectedLocation.lng.toFixed(4)}`
      });
    }
  }, [selectedLocation, setLocation]);

  const onSubmit = (data: FormValues) => {
    if (!selectedLocation) return;

    createMutation.mutate({
      data: {
        title: data.title,
        activityType: data.activityType,
        description: data.description,
        date: data.date,
        time: data.time,
        maxParticipants: data.maxParticipants ? parseInt(data.maxParticipants, 10) : null,
        address: addressDetails.address,
        district: addressDetails.district,
        metroStation: addressDetails.metroStation,
        walkingMinutes: addressDetails.walkingMinutes,
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lng,
        createdByTelegramId: user.id
      }
    });
  };

  return (
    <Layout hideNav noPadding>
      <div className="flex flex-col min-h-screen bg-[#1E1E1E]">
        <div className="flex items-center p-4 border-b border-[#333333] bg-[#1E1E1E] pt-[calc(1rem+env(safe-area-inset-top))] sticky top-0 z-10">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 rounded-full bg-[#D71E1B] flex items-center justify-center text-white shadow-md shadow-[#D71E1B]/30"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-[#E8E8E8] flex-1 pl-3">Детали события</h1>
        </div>

        <div className="flex-1 p-5 pb-28">
          <div className="bg-[#252525] rounded-xl p-4 mb-6 border border-[#333333] relative overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-1 bg-[#D71E1B]" />
            <p className="text-xs text-[#888888] mb-1 pl-2">Выбранное место</p>
            <p className="text-[#E8E8E8] font-medium pl-2">{addressDetails.address}</p>
            {addressDetails.metroStation && (
              <p className="text-sm text-[#FBD25A] mt-1 pl-2">
                🚇 {addressDetails.metroStation} ({addressDetails.walkingMinutes} мин)
              </p>
            )}
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#AAAAAA]">Название</FormLabel>
                    <FormControl>
                      <Input placeholder="Напр. Вечерний баскетбол 5х5" className="bg-[#252525] border-[#333333] text-[#E8E8E8] placeholder:text-[#555555] focus-visible:ring-[#D71E1B]" {...field} />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activityType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#AAAAAA]">Вид спорта</FormLabel>
                    <FormControl>
                      <Input placeholder="Напр. Баскетбол, Бег, Йога" className="bg-[#252525] border-[#333333] text-[#E8E8E8] placeholder:text-[#555555] focus-visible:ring-[#D71E1B]" {...field} />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#AAAAAA]">Дата</FormLabel>
                      <FormControl>
                        <Input type="date" className="bg-[#252525] border-[#333333] text-[#E8E8E8] focus-visible:ring-[#D71E1B]" {...field} />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[#AAAAAA]">Время</FormLabel>
                      <FormControl>
                        <Input type="time" className="bg-[#252525] border-[#333333] text-[#E8E8E8] focus-visible:ring-[#D71E1B]" {...field} />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="maxParticipants"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#AAAAAA]">Макс. участников (необязательно)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Напр. 10" className="bg-[#252525] border-[#333333] text-[#E8E8E8] placeholder:text-[#555555] focus-visible:ring-[#D71E1B]" {...field} />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[#AAAAAA]">Описание</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Опишите уровень игроков, что брать с собой и т.д." 
                        className="bg-[#252525] border-[#333333] text-[#E8E8E8] placeholder:text-[#555555] min-h-[100px] resize-none focus-visible:ring-[#D71E1B]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <div className="fixed bottom-0 left-0 w-full max-w-[430px] mx-auto p-4 bg-[#1E1E1E] border-t border-[#333333] pb-[calc(1rem+env(safe-area-inset-bottom))] z-10">
                <button 
                  type="submit"
                  disabled={createMutation.isPending}
                  className="w-full py-3.5 bg-[#D71E1B] hover:bg-[#B81815] text-white rounded-xl font-semibold flex items-center justify-center transition-colors shadow-lg shadow-[#D71E1B]/30"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Создание...
                    </>
                  ) : "Создать событие"}
                </button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}
