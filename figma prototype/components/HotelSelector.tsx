import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Building, MapPin, Star, DollarSign } from 'lucide-react';
import { getHotelsByCity } from '../data/hotels';
import { Hotel } from '../types/game';

export function HotelSelector() {
  const { playerPlan, selectHotel, traveler } = useGameStore();
  
  const availableHotels = playerPlan.destination.city 
    ? getHotelsByCity(playerPlan.destination.city)
    : [];

  const nights = traveler?.trip.window.nights || 0;

  if (!playerPlan.destination.city) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            Hotel Selection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">Select a destination first to see available hotels.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="w-5 h-5" />
          Hotel Selection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {playerPlan.hotel && (
          <div className="p-3 border border-blue-200 bg-blue-50 rounded-lg">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium">{playerPlan.hotel.name}</h4>
              <Badge variant="default">Selected</Badge>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Star className="w-3 h-3" />
                {playerPlan.hotel.stars} stars
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3" />
                {playerPlan.hotel.neighborhood} • Walk Score: {playerPlan.hotel.walk_score}
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-3 h-3" />
                ${playerPlan.hotel.price_per_night_usd}/night
                {nights > 0 && ` • Total: $${(playerPlan.hotel.price_per_night_usd * nights).toLocaleString()}`}
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {playerPlan.hotel.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h4 className="font-medium">Available Hotels in {playerPlan.destination.city}</h4>
          {availableHotels.map((hotel) => (
            <HotelCard
              key={hotel.hotel_id}
              hotel={hotel}
              nights={nights}
              isSelected={playerPlan.hotel?.hotel_id === hotel.hotel_id}
              onSelect={() => selectHotel(hotel)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface HotelCardProps {
  hotel: Hotel;
  nights: number;
  isSelected: boolean;
  onSelect: () => void;
}

function HotelCard({ hotel, nights, isSelected, onSelect }: HotelCardProps) {
  const totalCost = nights > 0 ? hotel.price_per_night_usd * nights : hotel.price_per_night_usd;

  return (
    <div className={`p-3 border rounded-lg ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}>
      <div className="flex justify-between items-start mb-2">
        <h5 className="font-medium">{hotel.name}</h5>
        <Button
          variant={isSelected ? "default" : "outline"}
          size="sm"
          onClick={onSelect}
        >
          {isSelected ? 'Selected' : 'Select'}
        </Button>
      </div>
      
      <div className="space-y-1 text-sm text-gray-600">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3" />
            {hotel.stars} stars
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {hotel.neighborhood}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span>Walk Score: {hotel.walk_score}</span>
          <div className="flex items-center gap-1">
            <DollarSign className="w-3 h-3" />
            ${hotel.price_per_night_usd}/night
            {nights > 0 && (
              <span className="ml-2 font-medium">
                Total: ${totalCost.toLocaleString()}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1 mt-2">
          {hotel.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}