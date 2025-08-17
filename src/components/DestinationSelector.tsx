'use client';

import { useState } from 'react';
import citiesData from '@/data/cities.json';
import { City } from '@/types/game';

interface DestinationSelectorProps {
  selectedDestination?: { city: string; country: string };
  onDestinationSelect: (destination: { city: string; country: string }) => void;
}

export function DestinationSelector({ selectedDestination, onDestinationSelect }: DestinationSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const filteredCities = citiesData.filter((city: City) =>
    city.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    city.country_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedCity = citiesData.find((city: City) => 
    city.city === selectedDestination?.city && city.country === selectedDestination?.country
  );

  return (
    <div className="relative">
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Cities
          </label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder="Type to search cities..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        {selectedCity && (
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Selected Destination
            </label>
            <div className="p-3 border border-gray-300 rounded-lg bg-gray-50">
              <div className="font-medium">{selectedCity.city}</div>
              <div className="text-sm text-gray-600">{selectedCity.country_name}</div>
              <div className="text-xs text-gray-500">{selectedCity.region}</div>
            </div>
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredCities.length > 0 ? (
            filteredCities.map((city: City) => (
              <button
                key={`${city.city}-${city.country}`}
                onClick={() => {
                  onDestinationSelect({ city: city.city, country: city.country });
                  setIsOpen(false);
                  setSearchTerm('');
                }}
                className="w-full p-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
              >
                <div className="font-medium">{city.city}</div>
                <div className="text-sm text-gray-600">{city.country_name}</div>
                <div className="text-xs text-gray-500">{city.region}</div>
              </button>
            ))
          ) : (
            <div className="p-3 text-gray-500 text-center">No cities found</div>
          )}
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
