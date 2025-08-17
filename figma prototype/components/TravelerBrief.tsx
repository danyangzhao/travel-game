import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { MapPin, Calendar, DollarSign, User } from 'lucide-react';

export function TravelerBrief() {
  const { traveler, revealedPreferences } = useGameStore();

  if (!traveler) return null;

  const { persona, trip } = traveler;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            {persona.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">Age:</span> {persona.age}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">Wealth:</span>
            <Badge variant={persona.wealth === 'high' ? 'default' : persona.wealth === 'moderate' ? 'secondary' : 'outline'}>
              {persona.wealth}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">Mobility:</span>
            <Badge variant="outline">{persona.mobility}</Badge>
          </div>
          <div className="text-sm">
            <span className="font-medium">Vibe:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {persona.vibe.map((v) => (
                <Badge key={v} variant="secondary" className="text-xs">
                  {v}
                </Badge>
              ))}
            </div>
          </div>
          {persona.notes && (
            <div className="text-sm">
              <span className="font-medium">Notes:</span>
              <p className="text-gray-600 mt-1">{persona.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Trip Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4" />
            <span className="font-medium">Origin:</span> {trip.origin_airport}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">Window:</span> {trip.window.earliest} to {trip.window.latest} ({trip.window.nights} nights)
          </div>
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4" />
            <span className="font-medium">Budget:</span> ${trip.budget_usd.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Known Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm">
            <span className="font-medium text-green-700">Likes:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {persona.nice_to_have.map((item) => (
                <Badge key={item} variant="outline" className="text-xs border-green-200 text-green-700">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
          <div className="text-sm">
            <span className="font-medium text-red-700">Dislikes:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {persona.dislikes.map((item) => (
                <Badge key={item} variant="outline" className="text-xs border-red-200 text-red-700">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
          <div className="text-sm">
            <span className="font-medium text-orange-700">Deal Breakers:</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {persona.dealbreakers.map((item) => (
                <Badge key={item} variant="destructive" className="text-xs">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {revealedPreferences.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-800">Revealed Preferences</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {revealedPreferences.map((pref, index) => (
                <div key={index} className="text-sm">
                  <Badge 
                    variant={pref.type === 'hard' ? 'destructive' : pref.type === 'soft' ? 'default' : 'secondary'}
                    className="mr-2"
                  >
                    {pref.type}
                  </Badge>
                  {pref.text}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}