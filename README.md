# Learning Trajectory Engine

A lightweight web application that operationalizes developmental learning trajectories based on textual artifacts. This system enables instructors to track student learning progression across multiple dimensions using AI-assisted coding and longitudinal visualization.

## Overview

The Learning Trajectory Engine provides a complete workflow for:

1. **Capturing** course learning objectives and rubric dimensions
2. **Storing** student portfolios with baseline diagnostics and assignments
3. **Coding** student work using AI-powered first-pass analysis
4. **Reviewing** and approving AI-generated codes with instructor oversight
5. **Visualizing** longitudinal learning trajectories across rubric dimensions

## Tech Stack

- **Frontend & Backend**: Next.js 14 (App Router)
- **Database & Storage**: Supabase (PostgreSQL + File Storage + Auth)
- **AI Coding**: OpenAI GPT-4 or Anthropic Claude
- **Visualization**: Recharts
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Features

### Core Functionality

- ✅ **User Authentication** - Instructor-only access via Supabase Auth
- ✅ **Course Setup** - Define learning objectives and configure rubric dimensions
- ✅ **Student Management** - Create and manage student portfolios
- ✅ **Artifact Upload** - Upload scanned images, PDFs, or text files
- ✅ **AI Coding** - Automatic first-pass coding using configurable rubrics
- ✅ **Instructor Review** - Edit and approve AI-generated codes
- ✅ **Trajectory Visualization** - Line charts and radar charts showing learning progression
- ✅ **OCR Support** - Extract text from images and PDFs (extensible)

### Rubric Dimensions

The default rubric includes five dimensions based on learning sciences frameworks:

1. **Discourse** - Gee's discourse features (1-5 scale)
2. **Epistemic** - Epistemic sophistication / knowledge-building (1-5 scale)
3. **ICAP** - Interactive, Constructive, Active, or Passive engagement (categorical)
4. **Metacognition** - Metacognitive self-awareness (1-5 scale)
5. **Disciplinary** - Disciplinary reasoning / cognitive apprenticeship (1-5 scale)

## Project Structure

```
learning-trajectory-engine/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── artifacts/            # Artifact management endpoints
│   │   ├── codeArtifact/         # AI coding endpoint
│   │   ├── course-objectives/    # Course objectives CRUD
│   │   ├── rubric/               # Rubric management
│   │   ├── students/             # Student management
│   │   └── trajectory/           # Trajectory data endpoints
│   ├── artifacts/[id]/           # Artifact review page
│   ├── course-setup/             # Course configuration page
│   ├── dashboard/                # Main dashboard
│   ├── login/                    # Authentication pages
│   ├── signup/
│   ├── students/                 # Student management pages
│   │   ├── [id]/                 # Individual student portfolio
│   │   │   ├── trajectory/       # Trajectory visualization
│   │   │   └── upload/           # Artifact upload
│   │   └── new/                  # Create new student
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page (redirects to login)
├── components/                   # React components
│   └── Navigation.tsx            # Main navigation bar
├── lib/                          # Utility libraries
│   ├── supabase/
│   │   ├── client.ts             # Supabase client configuration
│   │   └── storage.ts            # File storage utilities
│   ├── types/
│   │   └── index.ts              # TypeScript type definitions
│   └── utils/
│       ├── ocr.ts                # OCR utilities (extensible)
│       └── trajectory.ts         # Trajectory calculation utilities
├── scripts/                      # Utility scripts
│   ├── seed.sql                  # Sample data
│   ├── setup-storage.md          # Storage setup guide
│   ├── test-data-generator.ts   # Generate test trajectories
│   └── test-sample.txt           # Sample student essay
├── supabase/
│   └── schema.sql                # Database schema
├── .env.local.example            # Environment variables template
├── next.config.js                # Next.js configuration
├── package.json                  # Dependencies
├── tailwind.config.js            # Tailwind CSS configuration
└── tsconfig.json                 # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- A Supabase account (free tier is sufficient)
- (Optional) OpenAI or Anthropic API key for AI coding

### 1. Clone and Install

```bash
git clone <repository-url>
cd learning-trajectory-engine
npm install
```

### 2. Set Up Supabase

#### Create a Supabase Project

1. Go to https://app.supabase.com
2. Create a new project
3. Wait for the database to initialize

#### Run the Database Schema

1. Go to the SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `supabase/schema.sql`
3. Click "Run" to execute

This will create:
- Database tables (students, portfolios, artifacts, etc.)
- Default rubric configuration
- Row Level Security policies
- Indexes and triggers

#### Set Up Storage

Follow the instructions in `scripts/setup-storage.md` to create the `student-artifacts` storage bucket.

Quick version:
1. Go to Storage in Supabase dashboard
2. Create a new bucket named `student-artifacts`
3. Set it as **public**
4. Add the storage policies from `scripts/setup-storage.md`

#### (Optional) Add Seed Data

To add sample students and course objectives:

```bash
# In Supabase SQL Editor
# Run scripts/seed.sql
```

### 3. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your credentials:

```env
# Get these from Supabase Dashboard > Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional: Add one or both AI providers
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create an Instructor Account

1. Navigate to http://localhost:3000 (redirects to /login)
2. Click "Sign up"
3. Create an account with your email and password
4. Sign in with your credentials

## Usage Guide

### Initial Setup

1. **Configure Course** (`/course-setup`)
   - Add Course Learning Objectives (CLOs)
   - Review the default rubric configuration
   - (Optional) Modify rubric via Supabase dashboard

2. **Add Students** (`/students/new`)
   - Enter student name, email, and optional ID
   - A portfolio is automatically created for each student

### Working with Student Artifacts

#### Upload a Baseline Diagnostic

1. Navigate to a student's portfolio (`/students/{id}`)
2. Click "Upload Baseline" or "Upload Artifact"
3. Select artifact type: "Baseline Diagnostic"
4. Choose a file (PDF, image, or text)
5. Provide a title
6. Click "Upload & Process"

The system will:
- Upload the file to Supabase Storage
- Extract text (OCR for images/PDFs)
- Run AI first-pass coding
- Present results for instructor review

#### Upload an Assignment

Same process as baseline, but select "Assignment" as the type.

#### Review and Approve AI Coding

1. After upload, you're directed to the artifact review page
2. Review the extracted text content
3. Compare AI-generated scores with rubric criteria
4. Edit scores if needed
5. Add instructor notes (optional)
6. Click "Approve & Save Coding"

This updates the student's learning trajectory automatically.

### Viewing Learning Trajectories

1. Navigate to a student's portfolio
2. Click "View Trajectory"
3. Toggle between:
   - **Line Chart** - Shows progression over time for each dimension
   - **Radar Chart** - Shows current performance profile
4. Select/deselect dimensions to focus on specific aspects
5. View detailed timeline with artifact-by-artifact breakdown

## AI Coding System

### How It Works

The AI coding endpoint (`/api/codeArtifact`) accepts:
- Student artifact text
- Rubric configuration

It returns structured JSON with scores for each dimension:

```json
{
  "discourse": 3,
  "epistemic": 4,
  "icap": "Constructive",
  "metacognition": 3,
  "disciplinary": 4,
  "explanation": "Rationale for the scores..."
}
```

### Providers

The system supports:
- **Anthropic Claude** (recommended)
- **OpenAI GPT-4**
- **Placeholder mode** (for testing without API keys)

Configure by setting the appropriate environment variable.

### Customizing AI Prompts

Edit `app/api/codeArtifact/route.ts` to modify the `buildCodingPrompt()` function.

## Extending the System

### Adding OCR Support

The system includes placeholder OCR functions in `lib/utils/ocr.ts`. To enable real OCR:

**Option 1: Tesseract.js (client-side)**
```bash
npm install tesseract.js
```

Update `extractTextFromImage()` in `lib/utils/ocr.ts`.

**Option 2: Google Cloud Vision**
```bash
npm install @google-cloud/vision
```

Add service account credentials and update the function.

**Option 3: AWS Textract or Azure Computer Vision**

Follow respective SDK documentation.

### Modifying the Rubric

1. Go to Supabase Dashboard > Database > rubric table
2. Edit the `rubric_json` column (JSONB)
3. Update the structure to match your needs
4. The system will automatically use the active rubric (highest version with `is_active = true`)

### Adding New Artifact Types

1. Update the database type constraint in `schema.sql`
2. Add the type to TypeScript types in `lib/types/index.ts`
3. Update UI components to display the new type

### Custom Visualizations

The trajectory page uses Recharts. To add new charts:

1. Edit `app/students/[id]/trajectory/page.tsx`
2. Import additional Recharts components
3. Add new visualization modes

## Database Schema

### Key Tables

- **students** - Student records
- **portfolios** - One portfolio per student
- **artifacts** - All uploaded student work
- **trajectories** - Computed trajectory points (one per dimension per artifact)
- **course_objectives** - Course learning objectives
- **rubric** - Rubric configurations (versioned)

See `supabase/schema.sql` for complete schema with indexes, triggers, and policies.

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/students` | GET, POST | List/create students |
| `/api/students/[id]` | GET, PATCH, DELETE | Student details |
| `/api/artifacts` | POST | Create artifact |
| `/api/artifacts/[id]` | GET, PATCH, DELETE | Artifact operations |
| `/api/codeArtifact` | POST | AI coding analysis |
| `/api/rubric` | GET, POST | Rubric management |
| `/api/course-objectives` | GET, POST | Objectives CRUD |
| `/api/trajectory/[studentId]` | GET | Get trajectory data |

## Testing

### Generate Test Data

To populate the database with realistic trajectory data:

```bash
npx ts-node scripts/test-data-generator.ts
```

This creates sample artifacts with progressive scores for the first student in your database.

### Manual Testing Workflow

1. Sign up as an instructor
2. Run seed.sql to create sample students
3. Navigate to Course Setup and add objectives
4. Go to a student portfolio
5. Upload the sample text file from `scripts/test-sample.txt`
6. Review and approve the AI coding
7. Upload additional artifacts
8. View the trajectory visualization

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

The app will automatically work with Vercel's Edge Runtime.

### Other Platforms

The app is a standard Next.js application and can be deployed to:
- Netlify
- Railway
- Render
- Any Node.js hosting platform

Ensure environment variables are configured on your platform.

## Architecture Decisions

### Why This Stack?

- **Next.js**: Full-stack React framework with API routes, no separate backend needed
- **Supabase**: PostgreSQL + Auth + Storage in one service, generous free tier
- **TypeScript**: Type safety throughout the application
- **Tailwind CSS**: Rapid UI development with utility classes
- **Recharts**: React-native charts, highly customizable

### Design Principles

1. **Simplicity over complexity** - Minimal abstractions, clear code paths
2. **Extensibility** - Easy to add new features without major refactoring
3. **Instructor control** - AI assists, but instructor has final say on all coding
4. **Data integrity** - Audit trail of AI vs. instructor coding decisions
5. **Privacy first** - All data stored in your Supabase instance, not shared

## Troubleshooting

### "Failed to fetch" errors

- Check that `.env.local` has correct Supabase credentials
- Verify Supabase project is running (not paused)
- Check browser console for CORS errors

### File upload fails

- Ensure storage bucket `student-artifacts` exists and is public
- Verify storage policies are set correctly
- Check file size limits in Supabase dashboard

### AI coding returns placeholder results

- Verify `ANTHROPIC_API_KEY` or `OPENAI_API_KEY` is set
- Check API key has sufficient credits
- Review API endpoint logs in terminal

### Trajectory visualization is empty

- Ensure artifacts have `final_coding` set (approved by instructor)
- Check that trajectory records were created in database
- Verify student has uploaded and coded artifacts

## Future Enhancements

Potential features for future development:

- [ ] Multi-instructor support with role-based access
- [ ] Batch upload of artifacts
- [ ] Export trajectory data to CSV/Excel
- [ ] Comparative analytics across students
- [ ] Assignment templates and rubric presets
- [ ] Integration with LMS (Canvas, Moodle, etc.)
- [ ] Mobile-responsive dashboard improvements
- [ ] Advanced OCR with handwriting recognition
- [ ] AI-generated suggestions for improvement
- [ ] Student-facing portfolio view

## Contributing

This is an educational prototype. Contributions are welcome:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

See LICENSE file for details.

## Support

For issues and questions:
- Check the troubleshooting section above
- Review the Supabase documentation: https://supabase.com/docs
- Review the Next.js documentation: https://nextjs.org/docs

## Acknowledgments

Built with modern web technologies and informed by learning sciences research on:
- Gee's discourse analysis frameworks
- ICAP framework (Chi & Wylie)
- Epistemic cognition research
- Metacognitive development theories
- Cognitive apprenticeship models

---

**Built for educators who want to operationalize learning trajectories with simplicity and transparency.**
