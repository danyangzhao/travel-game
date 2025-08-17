import { TravelerPersona, TripRequirements } from '@/types/game';

interface TravelerCardProps {
  persona: TravelerPersona;
  trip: TripRequirements;
}

export function TravelerCard({ persona, trip }: TravelerCardProps) {
  const getWealthColor = (wealth: string) => {
    switch (wealth) {
      case 'high': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getMobilityColor = (mobility: string) => {
    switch (mobility) {
      case 'high': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'low': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
          {persona.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-900">{persona.name}</h3>
          <p className="text-gray-600">{persona.age} years old</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-500">Wealth</p>
          <p className={`font-medium ${getWealthColor(persona.wealth)}`}>
            {persona.wealth.charAt(0).toUpperCase() + persona.wealth.slice(1)}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Mobility</p>
          <p className={`font-medium ${getMobilityColor(persona.mobility)}`}>
            {persona.mobility.charAt(0).toUpperCase() + persona.mobility.slice(1)}
          </p>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-500 mb-2">Vibe</p>
        <div className="flex flex-wrap gap-1">
          {persona.vibe.map((vibe, index) => (
            <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              {vibe}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-500 mb-2">Dealbreakers</p>
        <ul className="text-sm text-gray-700 space-y-1">
          {persona.dealbreakers.map((dealbreaker, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
              {dealbreaker}
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-500 mb-2">Nice to have</p>
        <ul className="text-sm text-gray-700 space-y-1">
          {persona.nice_to_have.map((pref, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
              {pref}
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-4">
        <p className="text-sm text-gray-500 mb-2">Dislikes</p>
        <ul className="text-sm text-gray-700 space-y-1">
          {persona.dislikes.map((dislike, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
              {dislike}
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t pt-4">
        <p className="text-sm text-gray-500 mb-2">Trip Requirements</p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Origin</p>
            <p className="font-medium">{trip.origin_airport}</p>
          </div>
          <div>
            <p className="text-gray-500">Budget</p>
            <p className="font-medium">${trip.budget_usd.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-gray-500">Nights</p>
            <p className="font-medium">{trip.window.nights}</p>
          </div>
          <div>
            <p className="text-gray-500">Date Window</p>
            <p className="font-medium text-xs">
              {new Date(trip.window.earliest).toLocaleDateString()} - {new Date(trip.window.latest).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {persona.notes && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600 italic">&quot;{persona.notes}&quot;</p>
        </div>
      )}
    </div>
  );
}
