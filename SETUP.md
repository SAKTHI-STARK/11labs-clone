# Voice Agent Studio - Setup Instructions

## Overview
A modern web platform for creating and customizing AI voice agents, similar to ElevenLabs' Voice Agent Studio. Built with React, TypeScript, Tailwind CSS, shadcn/ui, and Supabase. Fully optimized for desktop viewing with large, spacious layouts and premium visual design.

## Features
- User authentication with Supabase
- Create and manage AI voice agents
- Customizable voice settings (pitch, speed, tone, accent)
- System prompts and first messages
- LLM configuration (GPT-4, Claude models)
- Voice preview functionality
- Test agent interface with chat
- Dark/light mode support
- Full desktop optimization with enhanced spacing and typography
- Smooth animations with Framer Motion
- Premium card layouts with hover effects
- Large, accessible UI elements for desktop

## Database Setup

The database schema is already configured with:
- `agents` table: Stores all voice agent configurations
- `api_keys` table: Stores API keys for external services
- Row Level Security (RLS) enabled on all tables
- Automated timestamp management

## Configuration

Your Supabase credentials are already configured in `.env`:
- VITE_SUPABASE_URL: https://qrsgtafzramtgoytmfjx.supabase.co
- VITE_SUPABASE_ANON_KEY: (configured)

## Getting Started

1. Sign up for an account using the authentication page
2. Create your first voice agent by clicking "Create New Agent"
3. Configure the agent's:
   - Basic info (name, description, avatar)
   - System prompt (defines agent behavior)
   - First message (initial greeting)
   - Voice settings (model, pitch, speed, tone, accent)
   - LLM settings (model, temperature, max tokens)
4. Test your agent using the "Test Agent" button
5. Save your agent configuration

## Pages & Navigation

- **Agents**: Main dashboard showing all created agents
- **Voice Library**: Placeholder for voice collection (coming soon)
- **API Keys**: Placeholder for API key management (coming soon)
- **Settings**: Placeholder for account settings (coming soon)

## Components

### Core Components
- `Sidebar`: Navigation with user profile dropdown
- `AgentCard`: Display agent information in card format
- `AgentEditor`: Comprehensive agent configuration interface
- `TestAgentModal`: Interactive testing interface with chat
- `Auth`: Sign in/sign up authentication forms

### API Functions
Located in `src/lib/api.ts`:
- `createAgent()`: Create a new voice agent
- `updateAgent()`: Update existing agent
- `deleteAgent()`: Remove an agent
- `getAgents()`: Fetch all user agents
- `getAgent()`: Fetch single agent by ID
- `previewVoice()`: Test voice configuration
- `testAgent()`: Test agent responses

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL with RLS)
- **Authentication**: Supabase Auth
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Sonner (toast notifications)
- **Theme**: next-themes (light/dark mode)

## Development

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

## Notes

- Voice preview and agent testing currently use placeholder functions
- API key encryption should be implemented before production use
- External API integrations (OpenAI, ElevenLabs) need to be configured
- The Voice Library, API Keys, and Settings pages are placeholders for future development

## Desktop Optimizations

The application has been fully optimized for desktop viewing:

### Layout & Spacing
- Expanded sidebar (w-72) with improved visual hierarchy
- Large, well-spaced main content area with 8px spacing system
- Generous padding on all sections (px-6-8, py-8)
- Improved spacing between form elements (5-8px)

### Typography & Sizing
- Larger heading sizes (h1: 3xl-4xl, h2: 2xl-3xl)
- Bigger input fields (h-11) and buttons (h-12)
- Larger avatar sizes (w-16 h-16 in cards, w-12 h-12 in sidebar)
- Enhanced font weights for better hierarchy

### Components
- **Sidebar**: 288px wide with gradient branding, larger nav items (h-11), user profile section
- **Agent Cards**: Full-height grid cards with 16px avatars, improved padding, sticky action buttons
- **Agent Editor**: Max-width 7xl with tabbed interface, larger form inputs, spacious layout
- **Forms**: 2-column layouts for related fields, 6-8 row textareas for content
- **Buttons**: Large size (lg) with increased padding (h-12 px-6), text-base font weight

### Visual Polish
- Enhanced shadows on hover (shadow-xl)
- Smooth transitions (duration-300)
- Gradient accents on branding elements
- Subtle background gradients in footer sections
- Border styling with secondary accent colors
- Icon sizing increased (w-5 h-5 in most places)

### Grid Layout
- Agent cards use 2-3 column grid (xl:grid-cols-2, 2xl:grid-cols-3)
- Proper aspect ratios maintained
- Cards grow to fill available height
- Flex layout ensures consistent card heights

## Next Steps

To make this production-ready:
1. Implement actual voice synthesis integration (ElevenLabs, OpenAI TTS, etc.)
2. Add LLM integration for agent responses
3. Implement API key management with encryption
4. Add voice library with sample voices
5. Create settings page for user preferences
6. Add analytics and usage tracking
7. Implement WebSocket for real-time voice streaming
8. Add file upload for custom avatars
9. Implement responsive mobile layout
10. Add keyboard shortcuts and accessibility features
