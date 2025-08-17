import { Hotel } from '../types/game';

export const HOTELS_DATA: Record<string, Hotel[]> = {
  "Prague": [
    {
      hotel_id: "PRG-01",
      name: "Maximilian Hotel",
      stars: 4,
      price_per_night_usd: 180,
      neighborhood: "Old Town",
      walk_score: 90,
      tags: ["boutique", "design", "historic"],
      lat: 50.089,
      lng: 14.429
    },
    {
      hotel_id: "PRG-02",
      name: "Golden Well Hotel",
      stars: 5,
      price_per_night_usd: 320,
      neighborhood: "Lesser Town",
      walk_score: 85,
      tags: ["luxury", "boutique", "castle-views"],
      lat: 50.087,
      lng: 14.403
    },
    {
      hotel_id: "PRG-03",
      name: "Hostel One Home",
      stars: 2,
      price_per_night_usd: 45,
      neighborhood: "New Town",
      walk_score: 88,
      tags: ["hostel", "budget", "social"],
      lat: 50.075,
      lng: 14.437
    }
  ],
  "Lisbon": [
    {
      hotel_id: "LIS-01",
      name: "Memmo Alfama Hotel",
      stars: 4,
      price_per_night_usd: 160,
      neighborhood: "Alfama",
      walk_score: 82,
      tags: ["boutique", "river-views", "historic"],
      lat: 38.714,
      lng: -9.129
    },
    {
      hotel_id: "LIS-02",
      name: "Corpo Santo Lisbon",
      stars: 5,
      price_per_night_usd: 280,
      neighborhood: "Chiado",
      walk_score: 95,
      tags: ["luxury", "design", "central"],
      lat: 38.711,
      lng: -9.142
    },
    {
      hotel_id: "LIS-03",
      name: "Yes! Lisbon Hostel",
      stars: 2,
      price_per_night_usd: 35,
      neighborhood: "Baixa",
      walk_score: 96,
      tags: ["hostel", "budget", "central"],
      lat: 38.708,
      lng: -9.137
    }
  ],
  "Budapest": [
    {
      hotel_id: "BUD-01",
      name: "Aria Hotel Budapest",
      stars: 5,
      price_per_night_usd: 240,
      neighborhood: "Castle District",
      walk_score: 78,
      tags: ["luxury", "music-themed", "spa"],
      lat: 47.498,
      lng: 19.037
    },
    {
      hotel_id: "BUD-02",
      name: "Brody House",
      stars: 4,
      price_per_night_usd: 140,
      neighborhood: "Jewish Quarter",
      walk_score: 92,
      tags: ["boutique", "artsy", "local"],
      lat: 47.496,
      lng: 19.060
    },
    {
      hotel_id: "BUD-03",
      name: "Maverick Lodge",
      stars: 2,
      price_per_night_usd: 28,
      neighborhood: "Pest Center",
      walk_score: 89,
      tags: ["hostel", "budget", "party"],
      lat: 47.497,
      lng: 19.057
    }
  ]
};

export function getHotelsByCity(city: string): Hotel[] {
  return HOTELS_DATA[city] || [];
}

export function getHotelById(city: string, hotelId: string): Hotel | null {
  const hotels = getHotelsByCity(city);
  return hotels.find(h => h.hotel_id === hotelId) || null;
}