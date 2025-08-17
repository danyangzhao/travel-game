'use client';
import { AIFeedback } from '@/types/game';
import { Lightbulb, AlertTriangle, Info } from 'lucide-react';

interface FeedbackModalProps {
  feedback: AIFeedback;
  onContinue: () => void;
}

export function FeedbackModal({ feedback, onContinue }: FeedbackModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Submission {feedback.submission} Feedback
          </h2>

          {/* Revealed Preferences */}
          {feedback.deltas.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                New Information Revealed
              </h3>
              <div className="space-y-2">
                {feedback.deltas.map((delta, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border-l-4 ${
                      delta.level === 'hard'
                        ? 'bg-red-50 border-red-400 text-red-800'
                        : 'bg-blue-50 border-blue-400 text-blue-800'
                    }`}
                  >
                    <div className="font-medium">
                      {delta.level === 'hard' ? 'Hard Constraint' : 'Soft Preference'}:
                    </div>
                    <div>{delta.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Hints */}
          {feedback.hints.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-600" />
                Suggestions
              </h3>
              <div className="space-y-2">
                {feedback.hints.map((hint, index) => (
                  <div key={index} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="text-yellow-800">{hint}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Issues */}
          {feedback.nits.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                Potential Issues
              </h3>
              <div className="space-y-2">
                {feedback.nits.map((nit, index) => (
                  <div key={index} className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="text-orange-800">{nit}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Continue Button */}
          <div className="flex justify-end pt-4 border-t">
            <button
              onClick={onContinue}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {feedback.submission === 1 ? 'Continue Planning' : 'See Final Results'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
