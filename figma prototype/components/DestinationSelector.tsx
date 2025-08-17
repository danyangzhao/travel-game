import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { MapPin, Calendar, Thermometer } from 'lucide-react';
import { checkClimateCompatibility, getClimateForDate } from '../data/climate';
import { Badge } from './ui/badge';

const AVAILABLE_CITIES = [
  { city: 'Prague', country: 'Czech Republic', code: 'CZ' },
  { city: 'Lisbon', country: 'Portugal', code: 'PT' },
  { city: 'Budapest', country: 'Hungary', code: 'HU' },
];

export function DestinationSelector() {
  const { playerPlan, updatePlayerPlan, traveler } = useGameStore();
  const [selectedCity, setSelectedCity] = useState(playerPlan.destination.city);

  const handleCityChange = (cityName: string) => {
    const cityData = AVAILABLE_CITIES.find(c => c.city === cityName);
    if (cityData) {
      setSelectedCity(cityName);
      updatePlayerPlan({
        destination: {
          city: cityData.city,
          country: cityData.country,
        },
      });
    }
  };

  const getClimateStatus = () => {
    if (!playerPlan.destination.city || !traveler) {
      return null;
    }

    // Use a sample date from the travel window to check climate
    const sampleDate = traveler.trip.window.earliest;
    const compatibility = checkClimateCompatibility(
      playerPlan.destination.city,
      sampleDate,
      traveler.trip.climate_pref
    );

    const climate = getClimateForDate(playerPlan.destination.city, sampleDate);

    return { compatibility, climate };
  };

  const climateStatus = getClimateStatus();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          Destination Selection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="city">Destination City</Label>
          <Select value={selectedCity} onValueChange={handleCityChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select a city" />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_CITIES.map((city) => (
                <SelectItem key={city.city} value={city.city}>
                  {city.city}, {city.country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {traveler && (
          <div className="p-3 rounded-lg bg-gray-50 border">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Trip Details</span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Duration: {traveler.trip.window.nights} nights</div>
              <div>Travel Window: {traveler.trip.window.earliest} - {traveler.trip.window.latest}</div>
            </div>
          </div>
        )}

        {climateStatus && (
          <div className="p-3 rounded-lg bg-gray-50 border">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="w-4 h-4" />
              <span className="font-medium">Climate Check</span>
              <Badge 
                variant={
                  climateStatus.compatibility === 'good' ? 'default' : 
                  climateStatus.compatibility === 'warning' ? 'secondary' : 
                  'destructive'
                }
              >
                {climateStatus.compatibility === 'good' ? '✓' : 
                 climateStatus.compatibility === 'warning' ? '⚠️' : 
                 '✗'}
              </Badge>
            </div>
            {climateStatus.climate && (
              <div className="text-sm text-gray-600">
                Temperature: {climateStatus.climate.t_min_c}°C - {climateStatus.climate.t_max_c}°C
                <br />
                Humidity: {climateStatus.climate.humidity_percent}% ({climateStatus.climate.humidity_band})
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}