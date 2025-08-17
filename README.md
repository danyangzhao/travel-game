# Travel Planner Game

A fast, replayable web game where you play as a travel planner racing against time to assemble the perfect trip for an eccentric traveler with hidden preferences.

## Features

- **Time-based gameplay**: Race against a timer (3, 5, or 8 minutes)
- **Hidden preferences**: Travelers have secret requirements that are revealed through feedback
- **Iterative planning**: Submit your plan twice with feedback, then final submission
- **AI scoring**: Rule-based evaluation system with detailed breakdown
- **Multiple destinations**: Choose from various cities with different hotels and activities
- **Budget management**: Track spending against traveler's budget
- **Practice & Challenge modes**: Learn the game or compete for high scores

## How to Play

1. **Study the traveler**: Review their preferences, dealbreakers, and requirements
2. **Choose destination**: Pick a city that fits the traveler's needs
3. **Select hotel**: Find accommodation that meets star rating, walkability, and style preferences
4. **Plan activities**: Add day-by-day activities that align with the traveler's interests
5. **Submit & iterate**: Get feedback, adjust your plan, and submit again
6. **Final score**: Achieve 80+ points to win!

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd travel-game
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## Game Mechanics

### Scoring Rubric (100 points total)
- **Budget adherence** (25 points): Stay within the traveler's budget
- **Hotel match** (25 points): Meet star rating, walkability, and style preferences
- **Activities alignment** (20 points): Choose activities that match the traveler's themes and pace
- **Logistics realism** (15 points): Consider climate, timing, and day distribution
- **Assumption quality** (10 points): Make reasonable inferences about preferences
- **Presentation completeness** (5 points): Provide clear planning notes

### Hidden Preferences
Travelers have secret requirements that are gradually revealed:
- **Hard constraints**: Must be followed (e.g., "avoid humid climates")
- **Soft preferences**: Nice to have (e.g., "river views are a plus")
- **Hints**: Clues about the traveler's personality

## Technology Stack

- **Frontend**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Icons**: Lucide React
- **Language**: TypeScript

## Data Sources

All game data is local and offline-first:
- **Cities**: Curated list of popular destinations
- **Hotels**: Sample hotels with pricing and amenities
- **Activities**: Activity templates with costs and tags
- **Climate**: Monthly weather data for each city

## Development

The game is built with a modular architecture:
- `src/components/`: UI components
- `src/store/`: State management with Zustand
- `src/lib/`: Game logic (traveler generation, scoring)
- `src/data/`: Static game data
- `src/types/`: TypeScript type definitions

## Future Enhancements

- Leaderboards and persistence
- More cities and activities
- Advanced AI scoring with LLMs
- Multiplayer challenges
- Mobile optimization

## License

MIT License - feel free to use this project for learning or building upon!
