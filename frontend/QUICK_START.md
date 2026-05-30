# HomeworkAI Frontend - Quick Start Guide

## Installation

```bash
cd frontend
npm install
```

## Environment Setup

Create a `.env` file in the frontend root:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_WS_URL=ws://localhost:3001

# Google OAuth
REACT_APP_GOOGLE_CLIENT_ID=your_google_client_id
```

## Development Server

```bash
npm start
```

Runs on http://localhost:3000

## Build for Production

```bash
npm run build
```

## Key File Locations

### Application Entry
- `src/index.tsx` - React app mount point
- `src/App.tsx` - Main routing configuration

### Core Features
- `src/store/` - Redux state management
- `src/services/api.ts` - All API endpoints
- `src/types/index.ts` - TypeScript interfaces

### Components by Feature
- `src/components/auth/` - Login, Google OAuth, route protection
- `src/components/dashboard/` - Dashboard widgets
- `src/components/assignments/` - Assignment management
- `src/components/common/` - Reusable UI components
- `src/components/layout/` - App shell

### Pages
- `src/pages/AIGeneratorPage.tsx` - AI assistant
- `src/pages/AnalyticsPage.tsx` - Performance analytics
- `src/pages/SchedulePage.tsx` - Schedule management
- `src/pages/StudyPage.tsx` - Study materials
- `src/pages/CollaborationPage.tsx` - Study groups
- `src/pages/SettingsPage.tsx` - User settings

## Main Routes

```
/login                    → LoginPage
/dashboard               → DashboardPage
/assignments            → AssignmentsPage
/assignments/:id        → AssignmentDetail
/assignments/new        → AssignmentForm
/ai                     → AIGeneratorPage
/analytics              → AnalyticsPage
/schedule               → SchedulePage
/study                  → StudyPage
/collaboration          → CollaborationPage
/settings               → SettingsPage
```

## Features

### ✅ Completed
- Authentication (Google OAuth + Email)
- Dashboard with stats and shortcuts
- Assignment management (CRUD)
- AI assistant with 3 modes
- Analytics and trends
- Schedule planning
- Study materials
- Collaboration features
- Settings and preferences
- Dark/Light theme
- Responsive design
- Type-safe TypeScript

### State Management
- Redux with Redux Toolkit
- 4 slices: auth, assignments, ui, analytics
- Async thunks for API calls
- Redux hooks for components

### UI Components
- 11 reusable common components
- 7 dashboard widgets
- 6 assignment components
- 3 auth components
- 5 layout components

## Testing

To run tests:
```bash
npm test
```

To run tests with coverage:
```bash
npm test -- --coverage
```

## Deployment

### Build
```bash
npm run build
```

### Environment Variables
Set these on your hosting platform:
- `REACT_APP_API_URL`
- `REACT_APP_WS_URL`
- `REACT_APP_GOOGLE_CLIENT_ID`

### Hosting Options
- Vercel: `vercel deploy`
- Netlify: `netlify deploy`
- AWS S3 + CloudFront
- GitHub Pages
- Docker container

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Router v6** - Routing
- **React Query** - Data fetching
- **Tailwind CSS** - Styling
- **Recharts** - Charts/graphs
- **Lucide React** - Icons
- **Axios** - HTTP client
- **Socket.io-client** - Real-time updates

## API Integration

All API calls are in `src/services/api.ts`. Each function:
- Returns proper TypeScript types
- Uses Axios client with auth
- Handles errors gracefully

To use an API function:
```typescript
import * as api from '../services/api';

const assignments = await api.getAssignments();
```

## Redux Usage

Access Redux state in components:
```typescript
import { useAppSelector, useAppDispatch } from '../store/hooks';

const { assignments, isLoading } = useAppSelector(state => state.assignments);
const dispatch = useAppDispatch();

dispatch(fetchAssignments());
```

## Custom Hooks

Ready-to-use hooks:
```typescript
import { useAuth } from '../hooks/useAuth';
import { useAssignments } from '../hooks/useAssignments';
import { useTheme } from '../hooks/useTheme';
import { useSocket } from '../hooks/useSocket';
import { useAnalytics } from '../hooks/useAnalytics';
```

## Styling

- Tailwind CSS with custom theme
- Dark mode enabled by default
- Custom animations in tailwind config
- Glass-morphism effects

To customize:
- Update `tailwind.config.js` for theme
- Edit `src/index.css` for global styles
- Component-level styling with Tailwind classes

## Common Tasks

### Add a New Page
1. Create component in `src/pages/YourPage.tsx`
2. Add route in `src/App.tsx`
3. Add navigation link in `Sidebar.tsx`

### Add a New Component
1. Create in `src/components/{category}/YourComponent.tsx`
2. Export from component folder
3. Use in pages

### Add Redux State
1. Create slice in `src/store/slices/yourSlice.ts`
2. Add to store in `src/store/store.ts`
3. Use hooks in components

### Connect API Endpoint
1. Add function to `src/services/api.ts`
2. Create async thunk in Redux slice
3. Dispatch from component

## Troubleshooting

### Blank page
- Check browser console for errors
- Verify environment variables
- Check API_URL is correct

### API calls failing
- Verify backend is running
- Check CORS configuration
- Verify auth token in localStorage

### Styling issues
- Rebuild Tailwind: `npm run build`
- Check dark mode class on html element
- Clear browser cache

### WebSocket not connecting
- Verify WS_URL is correct
- Check backend WebSocket server
- Check for CORS/HTTPS issues

## Performance Optimization

Already implemented:
- React.memo on components
- Lazy loading routes (optional)
- Debounced search
- Redux selectors
- React Query caching

## Accessibility

- Semantic HTML
- ARIA labels where needed
- Keyboard navigation support
- Color contrast compliance
- Focus indicators

## Security

- HTTPS recommended
- Secure token storage
- Protected routes
- Input validation
- CORS configuration
- XSS prevention with React

## Need Help?

Refer to:
- `BUILD_SUMMARY.md` - Complete build overview
- `FILE_INVENTORY.txt` - All created files
- Component comments - Inline documentation
- TypeScript types - Self-documenting interfaces

---

Built with ❤️ for HomeworkAI
