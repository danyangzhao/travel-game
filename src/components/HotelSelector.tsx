'use client';

import hotelsData from '@/data/hotels.json';
import { Hotel, TripRequirements } from '@/types/game';
import { Star, MapPin, Footprints } from 'lucide-react';

interface HotelSelectorProps {
  city: string;
  selectedHotel?: Hotel & { provider: string; price_total_usd: number; lat: number; lng: number };
  onHotelSelect: (hotel: Hotel & { provider: string; price_total_usd: number; lat: number; lng: number }) => void;
  tripRequirements: TripRequirements;
}

export function HotelSelector({ city, selectedHotel, onHotelSelect, tripRequirements }: HotelSelectorProps) {
  const cityHotels = hotelsData[city as keyof typeof hotelsData] || [];

  const handleHotelSelect = (hotel: Hotel) => {
    // Calculate total price for the trip duration
    const totalPrice = hotel.price_per_night_usd * tripRequirements.window.nights;
    
    const hotelWithTotal = {
      ...hotel,
      provider: 'stub', // Mock provider
      price_total_usd: totalPrice,
      lat: 0, // Mock coordinates
      lng: 0
    };
    
    onHotelSelect(hotelWithTotal);
  };

  const getHotelStatus = (hotel: Hotel) => {
    const issues: string[] = [];
    const positives: string[] = [];

    // Check star rating
    if (hotel.stars < tripRequirements.hotel.min_stars) {
      issues.push(`Below minimum ${tripRequirements.hotel.min_stars}★`);
    } else {
      positives.push(`${hotel.stars}★`);
    }

    // Check walk score
    if (hotel.walk_score < tripRequirements.hotel.walk_score_min) {
      issues.push(`Walk score ${hotel.walk_score} below ${tripRequirements.hotel.walk_score_min}`);
    } else {
      positives.push(`Walkable (${hotel.walk_score})`);
    }

    // Check style preferences
    const hasPreferredStyle = hotel.tags.some(tag => 
      tripRequirements.hotel.pref_style.includes(tag)
    );
    if (hasPreferredStyle) {
      positives.push('Preferred style');
    }

    return { issues, positives };
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        {cityHotels.map((hotel) => {
          const status = getHotelStatus(hotel);
          const isSelected = selectedHotel?.hotel_id === hotel.hotel_id;
          
          return (
            <button
              key={hotel.hotel_id}
              onClick={() => handleHotelSelect(hotel)}
              className={`p-4 border rounded-lg text-left transition-colors ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{hotel.name}</h3>
                  <p className="text-sm text-gray-600">{hotel.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">
                    ${hotel.price_per_night_usd}/night
                  </div>
                  <div className="text-sm text-gray-600">
                    ${hotel.price_per_night_usd * tripRequirements.window.nights} total
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-3">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm font-medium">{hotel.stars}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{hotel.neighborhood}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Footprints className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{hotel.walk_score}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {hotel.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Status indicators */}
              {status.positives.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {status.positives.map((positive, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full"
                    >
                      ✓ {positive}
                    </span>
                  ))}
                </div>
              )}

              {status.issues.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {status.issues.map((issue, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full"
                    >
                      ⚠ {issue}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {cityHotels.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No hotels available for this city
        </div>
      )}
    </div>
  );
}
