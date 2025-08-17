import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Brain, Plus, Trash2 } from 'lucide-react';

export function AssumptionsEditor() {
  const { playerPlan, addAssumption, removeAssumption } = useGameStore();
  const [newAssumption, setNewAssumption] = useState('');
  const [showInput, setShowInput] = useState(false);

  const handleAddAssumption = () => {
    if (newAssumption.trim()) {
      addAssumption(newAssumption.trim());
      setNewAssumption('');
      setShowInput(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5" />
          Your Assumptions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Document your reasoning and assumptions about the traveler's preferences. 
          This helps with scoring and shows your thought process.
        </p>

        {playerPlan.assumptions.length > 0 && (
          <div className="space-y-2">
            {playerPlan.assumptions.map((assumption, index) => (
              <div key={index} className="flex items-start gap-2 p-2 bg-gray-50 rounded border">
                <div className="flex-1 text-sm">{assumption}</div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeAssumption(index)}
                  className="text-red-600 hover:text-red-800 h-6 w-6 p-0"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {!showInput ? (
          <Button 
            variant="outline" 
            onClick={() => setShowInput(true)}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Assumption
          </Button>
        ) : (
          <div className="space-y-2">
            <Input
              value={newAssumption}
              onChange={(e) => setNewAssumption(e.target.value)}
              placeholder="e.g., High wealth suggests luxury preferences..."
              onKeyPress={(e) => e.key === 'Enter' && handleAddAssumption()}
              autoFocus
            />
            <div className="flex gap-2">
              <Button onClick={handleAddAssumption} disabled={!newAssumption.trim()}>
                Add
              </Button>
              <Button variant="outline" onClick={() => {
                setShowInput(false);
                setNewAssumption('');
              }}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="text-xs text-gray-500">
          <Badge variant="outline" className="text-xs mb-2">Tip</Badge>
          <p>Good assumptions might include wealth level implications, mobility considerations, 
          or cultural preferences based on the traveler's profile.</p>
        </div>
      </CardContent>
    </Card>
  );
}