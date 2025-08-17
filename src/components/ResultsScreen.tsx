'use client';
import { AIScore } from '@/types/game';
import { Trophy, Target, CheckCircle, XCircle } from 'lucide-react';

interface ResultsScreenProps {
  score: AIScore;
  onPlayAgain: () => void;
}

export function ResultsScreen({ score, onPlayAgain }: ResultsScreenProps) {
  const getScoreColor = (score: number, max: number) => {
    const percentage = (score / max) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = (score: number, max: number) => {
    const percentage = (score / max) * 100;
    if (percentage >= 80) return <CheckCircle className="w-5 h-5 text-green-600" />;
    if (percentage >= 60) return <Target className="w-5 h-5 text-yellow-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              {score.pass ? (
                <Trophy className="w-12 h-12 text-yellow-500" />
              ) : (
                <Target className="w-12 h-12 text-gray-500" />
              )}
              <h1 className="text-3xl font-bold text-gray-900">
                {score.pass ? 'Congratulations!' : 'Good Try!'}
              </h1>
            </div>
            <p className="text-xl text-gray-600 mb-4">
              {score.pass 
                ? 'You successfully planned a great trip!' 
                : 'You were close! Try again to improve your score.'
              }
            </p>
          </div>

          {/* Overall Score */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-8">
            <div className="text-center">
              <div className="text-4xl font-bold mb-2">
                {score.score_total}/100
              </div>
              <div className="text-lg opacity-90">
                {score.pass ? 'PASSED' : 'NEEDS IMPROVEMENT'}
              </div>
              <div className="text-sm opacity-75 mt-2">
                {score.explanation_short}
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {Object.entries(score.rubric).map(([category, rubricScore]) => (
              <div key={category} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 capitalize">
                    {category}
                  </h3>
                  {getScoreIcon(rubricScore.score, rubricScore.out_of)}
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Score</span>
                  <span className={`font-bold ${getScoreColor(rubricScore.score, rubricScore.out_of)}`}>
                    {rubricScore.score}/{rubricScore.out_of}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      getScoreColor(rubricScore.score, rubricScore.out_of).replace('text-', 'bg-')
                    }`}
                    style={{ width: `${(rubricScore.score / rubricScore.out_of) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-600 mt-2">{rubricScore.notes}</p>
              </div>
            ))}
          </div>

          {/* Detailed Explanation */}
          <div className="bg-blue-50 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Detailed Analysis</h3>
            <p className="text-gray-700 leading-relaxed">{score.explanation_long}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <button
              onClick={onPlayAgain}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              Play Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-semibold"
            >
              New Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
