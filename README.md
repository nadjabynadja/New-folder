# AI-Powered Habit Tracker

A beautiful, modern habit tracking application built with Next.js 15, TypeScript, and AI-powered coaching using Groq's free API. Track your habits, visualize your progress with interactive charts, and get personalized motivational insights from your AI coach.

## Features

### Core Functionality
- **Habit Management**: Create, edit, and delete habits with custom categories
- **Flexible Frequency System**:
  - Daily habits (track every day)
  - Weekly habits (e.g., "Exercise 3x per week" - flexible days)
  - Custom habits (specific days like Mon/Wed/Fri)
- **Completion Tracking**: Quick one-click completion with optional notes
- **Streak Calculation**: Automatic streak tracking based on frequency type
- **Categories & Tags**: Organize habits by user-defined categories with color coding

### Data Visualization
- **Stats Dashboard**: Hero section with key metrics (completion rate, active streaks, etc.)
- **Interactive Charts**:
  - Line chart showing completion rate over time (Recharts)
  - Bar chart for category breakdown
  - GitHub-style heatmap calendar
- **Progress Calendar**: Monthly view with color-coded completion intensity

### AI Coaching
- **Real AI Integration**: Powered by Groq's free llama-3.1-70b-versatile model
- **Personalized Suggestions**: Context-aware advice based on your actual habit data
- **Quick Prompts**: Pre-built questions to get started quickly
- **Mock Fallback**: Intelligent mock responses if API key not configured

### User Experience
- **Dark/Light Mode**: Smooth theme toggle with system preference detection
- **Responsive Design**: Beautiful on mobile, tablet, and desktop
- **Accessibility**: WCAG compliant with keyboard navigation
- **Data Persistence**: LocalStorage with auto-save
- **Export/Import**: Download and restore your data as JSON

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: Zustand with persist middleware
- **Charts**: Recharts
- **AI**: Groq SDK (free tier)
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- (Optional) Groq API key for AI coaching - [Get free key here](https://console.groq.com)

### Installation

1. **Clone or download this project**

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables** (optional for AI features):
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your Groq API key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

   **Note**: The app works fully without the API key - AI coach will use smart mock responses.

4. **Run the development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser** and navigate to [http://localhost:3000](http://localhost:3000)

## Usage Guide

### Creating Your First Habit

1. Click the **"New Habit"** button on the dashboard
2. Fill in the habit details:
   - **Name**: What you want to track (e.g., "Morning Meditation")
   - **Description**: Why it matters to you
   - **Category**: Choose existing or create new (e.g., "Wellness")
   - **Color**: Pick a visual identifier
   - **Frequency**:
     - Daily: Track every day
     - Weekly: Set target (e.g., 3x per week)
     - Custom: Select specific days (e.g., Mon/Wed/Fri)
   - **Target Streak** (optional): Set a goal (e.g., 30 days)
3. Click **"Create Habit"**

### Tracking Completions

- **Quick Complete**: Click the checkmark on any habit card
- **Add Note**: After completing, click the habit to add a note (e.g., "Ran 5K!")
- **View History**: See all past completions in the calendar view

### Using the AI Coach

1. Scroll to the **AI Habit Coach** section
2. Either:
   - Type your question (e.g., "I'm struggling with consistency")
   - Click a quick prompt button
3. Click **"Ask AI Coach"**
4. Get personalized suggestions based on your actual habit data

### Viewing Progress

- **Dashboard**: See overall stats at the top (completion rate, streaks, etc.)
- **Charts**: Analyze trends over time
- **Calendar**: GitHub-style heatmap shows daily activity
- **Category Performance**: See which areas you're excelling in

### Exporting/Importing Data

- **Export**: Click "Export Data" to download your habits as JSON
- **Import**: Click "Import Data" to restore from a backup file
- **Use Case**: Backup before resetting, transfer between devices, or migrate data

## Project Structure

```
habit-tracker/
├── app/
│   ├── api/ai-coach/route.ts     # AI API endpoint
│   ├── globals.css               # Tailwind + custom styles
│   ├── layout.tsx                # Root layout with theme
│   └── page.tsx                  # Main dashboard
├── components/
│   ├── ui/                       # shadcn/ui components
│   ├── AICoach.tsx               # AI coaching interface
│   ├── Header.tsx                # App header
│   ├── HabitCard.tsx             # Individual habit card
│   ├── HabitForm.tsx             # Create/edit form
│   ├── HabitList.tsx             # Habits grid with filters
│   ├── ProgressCalendar.tsx      # Heatmap calendar
│   ├── ProgressChart.tsx         # Recharts visualizations
│   ├── StatsCard.tsx             # Reusable stat card
│   └── ThemeToggle.tsx           # Dark/light mode switch
├── hooks/
│   ├── use-toast.ts              # Toast notifications
│   └── useHabits.ts              # Habit operations
├── lib/
│   ├── ai-service.ts             # Groq API integration
│   ├── store.ts                  # Zustand state management
│   ├── types.ts                  # TypeScript definitions
│   └── utils.ts                  # Utility functions
└── public/                       # Static assets
```

## Deployment

### Deploy to Vercel (Recommended)

This app is optimized for Vercel deployment:

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy on Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Add environment variable (if using AI):
     - Key: `GROQ_API_KEY`
     - Value: Your Groq API key
   - Click "Deploy"

3. **Done!** Your app will be live at `your-project.vercel.app`

### Alternative Deployment Options

- **Netlify**: Works with Next.js (configure build command: `npm run build`)
- **Railway**: Supports Next.js out of the box
- **Self-hosted**: Build with `npm run build` and serve with `npm start`

## Configuration

### Customizing Default Categories

Edit `lib/store.ts`:

```typescript
const DEFAULT_CATEGORIES: Category[] = [
  { name: 'Your Category', color: '#your-color' },
  // Add more...
]
```

### Changing Theme Colors

Edit `tailwind.config.ts` to customize the color palette.

### AI Model Configuration

The app uses `llama-3.1-70b-versatile` by default. To change the model, edit `lib/ai-service.ts`:

```typescript
model: 'llama-3.1-70b-versatile', // Change to another Groq model
```

## Features Roadmap (Future Enhancements)

- [ ] User authentication (Clerk/Auth.js)
- [ ] Backend database (Supabase/PostgreSQL)
- [ ] Push notifications/reminders
- [ ] Social features (share progress with friends)
- [ ] Advanced analytics dashboard
- [ ] Habit templates library
- [ ] Mobile app (React Native/Expo)
- [ ] Weekly/monthly reports via email
- [ ] Integration with fitness trackers

## Troubleshooting

### AI Coach Not Working

- **Check API Key**: Ensure `GROQ_API_KEY` is set in `.env.local`
- **Restart Server**: After adding environment variables, restart dev server
- **Check Console**: Open browser DevTools to see error messages
- **Fallback Mode**: Without API key, mock responses will be used (still functional!)

### Data Not Persisting

- **Clear Cache**: Try clearing browser localStorage
- **Check Browser**: Some browsers block localStorage in incognito mode
- **Export First**: Always export data before clearing browser data

### Styling Issues

- **Rebuild**: Run `npm run build` to ensure Tailwind compiles correctly
- **Clear .next**: Delete `.next` folder and restart dev server

## Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- AI powered by [Groq](https://groq.com/)
- Icons by [Lucide](https://lucide.dev/)
- Charts by [Recharts](https://recharts.org/)

## Support

Have questions or issues?

- Open an issue on GitHub
- Check the troubleshooting section above
- Review the code comments for implementation details

---

**Happy habit tracking!** Build the life you want, one day at a time.
