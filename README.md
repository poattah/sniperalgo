# Prince's 0DTE Chart Coach

An AI-powered trading chart analysis tool that provides actionable trade plans for SPY 0DTE options based on a systematic strategy combining trend analysis, MACD momentum, and break & retest patterns.

## Features

- **AI Vision Analysis**: Upload trading chart screenshots and get instant analysis using OpenAI's GPT-4 Vision
- **Strategy-Based Guidance**: Analysis follows a specific trading strategy (trend + MACD + break & retest)
- **Actionable Trade Plans**: Get bias, setup identification, entry triggers, and invalidation rules
- **Database Storage**: All analyses are stored in a local SQLite database for tracking
- **Real-time Processing**: Fast analysis with processing time tracking
- **Modern UI**: Clean, dark-themed interface built with Next.js and Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **AI**: OpenAI GPT-4 Vision API
- **Image Processing**: Sharp

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- OpenAI API key (get one at https://platform.openai.com/api-keys)

## Setup Instructions

### 1. Clone and Install

```bash
# Install dependencies
npm install
```

### 2. Environment Configuration

Copy the example environment file and add your OpenAI API key:

```bash
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="sk-your-actual-api-key-here"
```

### 3. Database Setup

Initialize the database:

```bash
# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000/chart-coach](http://localhost:3000/chart-coach) in your browser.

## Usage

1. **Upload Chart**: Click the upload area and select a screenshot of your trading chart (15m/5m SPY works best)
2. **Analyze**: Click "Analyze this chart" button
3. **Review Plan**: Get AI-generated trade plan with:
   - Market bias (bullish/bearish/neutral)
   - Current setup identification
   - Actionable entry/exit guidance
   - Invalidation rules
   - Strategy notes

## Trading Strategy

The AI coach analyzes charts based on this systematic approach:

1. **Trend Identification**: Determines overall trend using higher timeframe price action
2. **MACD Momentum**: Confirms momentum direction and strength
3. **Break & Retest**: Identifies structural breaks and retest opportunities for entries
4. **Risk Management**: Provides specific invalidation rules for each trade idea

**Key Principle**: The coach will warn against chase entries at extended levels and emphasize waiting for proper pullback setups.

## Project Structure

```
sniperalgo/
├── app/
│   ├── api/
│   │   └── analyze-chart/
│   │       └── route.ts          # API endpoint for chart analysis
│   ├── chart-coach/
│   │   └── page.tsx              # Main chart coach page
│   └── generated/
│       └── prisma/               # Generated Prisma client
├── lib/
│   └── prisma.ts                 # Prisma client singleton
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── migrations/               # Database migrations
├── .env                          # Environment variables (not in git)
├── .env.example                  # Environment template
└── README.md                     # This file
```

## Database Schema

### ChartAnalysis Model

```prisma
model ChartAnalysis {
  id             String   @id @default(cuid())
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  fileName       String
  fileSize       Int
  imageUrl       String?

  bias           String
  setup          String
  action         String
  invalidations  String   // JSON array
  notes          String?

  aiModel        String
  processingTime Int?
}
```

## API Reference

### POST /api/analyze-chart

Analyzes a trading chart screenshot and returns trade plan.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with `file` field (image file)

**Response:**
```json
{
  "bias": "Bullish trend, extended",
  "setup": "Waiting for pullback / break & retest",
  "action": "Do NOT enter here. Wait for pullback to demand zone...",
  "invalidations": [
    "Bullish idea invalid if price closes below prior higher low",
    "No trade if price chops sideways with shrinking volume"
  ],
  "notes": "Based on your strategy: trend + MACD + break-and-retest...",
  "id": "clxxx...",
  "processingTime": 2341
}
```

## Development

### View Database

```bash
npx prisma studio
```

This opens a GUI at http://localhost:5555 to view and edit your database.

### Reset Database

```bash
npx prisma migrate reset
```

### Build for Production

```bash
npm run build
npm start
```

## Cost Considerations

This app uses OpenAI's GPT-4 Vision API which costs approximately $0.01-0.03 per image analysis depending on image size. Monitor your usage at https://platform.openai.com/usage

## Troubleshooting

### "No response from OpenAI"
- Check that your OPENAI_API_KEY is valid
- Ensure you have credits in your OpenAI account
- Check the console for detailed error messages

### Database errors
- Run `npx prisma generate` to regenerate the Prisma client
- Run `npx prisma migrate dev` to apply pending migrations

### Image upload fails
- Check file size (keep under 20MB for best results)
- Ensure the file is a valid image format (PNG, JPG, JPEG)

## License

MIT

## Contributing

This is a personal trading tool. Feel free to fork and customize for your own strategy!
