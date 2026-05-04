import { create } from 'zustand';

export interface LocationDetails {
  lat: number;
  lng: number;
  address: string;
  district: string;
  metroStation: string;
  walkingMinutes: number;
}

interface LocationState {
  selectedLocation: LocationDetails | null;
  setSelectedLocation: (loc: LocationDetails | null) => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  selectedLocation: null,
  setSelectedLocation: (loc) => set({ selectedLocation: loc }),
}));

export const MOSCOW_DISTRICTS: Record<string, { lat: number; lng: number }> = {
  "Центральный": { lat: 55.7522, lng: 37.6156 },
  "Северный": { lat: 55.8193, lng: 37.5951 },
  "Северо-восточный": { lat: 55.8507, lng: 37.7097 },
  "Восточный": { lat: 55.7617, lng: 37.8017 },
  "Юго-восточный": { lat: 55.7134, lng: 37.7782 },
  "Южный": { lat: 55.6574, lng: 37.6430 },
  "Юго-западный": { lat: 55.6546, lng: 37.4977 },
  "Западный": { lat: 55.7381, lng: 37.3887 },
  "Северо-западный": { lat: 55.8114, lng: 37.4068 },
  "Зеленоград": { lat: 55.9867, lng: 37.1980 },
};
