# Kindness Quest

A community service platform designed for children under 18 to discover, share, and participate in volunteer opportunities through a gamified experience.

## Features

### Complete Quiz System (7 Quizzes)
- **Community Service Match Quiz** - 100 points, 20 questions, service type matching
- **How Kind You Are Quiz** - 75 points, 20 questions, kindness level assessment  
- **Animal Kindness Quiz** - 50 points, 10 questions, animal compassion
- **Environment Kindness Quiz** - 50 points, 10 questions, eco-friendly behaviors
- **Education Kindness Quiz** - 50 points, 10 questions, supporting learning
- **Health Kindness Quiz** - 50 points, 10 questions, wellness and care
- **Helping People Kindness Quiz** - 50 points, 10 questions, helping others in need

### Core Features
- **User Authentication**: Email-based registration with parental consent for users under 18
- **Points System**: Earn "kindness points" through quiz completion and community service participation
- **Leaderboard**: Track progress and compare with other community heroes
- **Community Posts**: Create and share volunteer opportunities with AI moderation
- **Age-Appropriate**: Built specifically for users under 18 with safety features

### Technical Stack
- **Frontend**: React with TypeScript, Vite, Tailwind CSS, Shadcn/ui components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Simple email/password with localStorage session management
- **AI Integration**: OpenAI GPT for content moderation and improvement

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   DATABASE_URL=your_postgresql_connection_string
   OPENAI_API_KEY=your_openai_api_key
   ```

3. Push database schema:
   ```bash
   npm run db:push
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/         # Application pages
│   │   └── lib/           # Utilities and configuration
├── server/                # Express backend
│   ├── routes.ts          # API endpoints
│   ├── storage.ts         # Database operations
│   └── initialize-quiz.ts # Quiz initialization
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database schema definitions
└── README.md
```

## Quiz System

All quizzes are accessible without authentication but points are only awarded to logged-in users. Each quiz provides personalized results and prevents retaking for fairness.

## Safety Features

- Parental consent required for users under 18
- AI-moderated content to ensure appropriate community posts
- No personal information sharing in public posts
- Safe, encouraging environment focused on community service

## Contributing

This project was built to encourage kindness and community service among young people. Contributions that align with this mission are welcome.

## License

This project is designed for educational and community service purposes.