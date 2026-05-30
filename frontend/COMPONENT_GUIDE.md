# HomeworkAI Frontend - Component Guide

## Component Hierarchy & Organization

```
src/components/
├── layout/
│   ├── AppLayout.tsx          # Main container component
│   ├── Sidebar.tsx            # Navigation sidebar
│   ├── Header.tsx             # Top navigation bar
│   ├── MobileNav.tsx          # Mobile bottom navigation
│   └── ThemeToggle.tsx        # Dark/Light mode toggle
│
├── common/                    # Reusable UI Building Blocks
│   ├── Button.tsx             # Variants: primary, secondary, danger, ghost
│   ├── Card.tsx               # Glass-morphism container
│   ├── Badge.tsx              # Status/Priority badges
│   ├── Modal.tsx              # Dialog overlay
│   ├── ProgressBar.tsx        # Progress visualization
│   ├── Spinner.tsx            # Loading indicator
│   ├── EmptyState.tsx         # No-data fallback
│   ├── ErrorBoundary.tsx      # Error handling
│   ├── SearchBar.tsx          # Debounced search
│   ├── Tabs.tsx               # Tabbed interface
│   └── Tooltip.tsx            # Hover hints
│
├── auth/                      # Authentication
│   ├── LoginPage.tsx          # Login screen
│   ├── GoogleAuthButton.tsx   # Google Sign-In
│   └── ProtectedRoute.tsx     # Route guard
│
├── dashboard/                 # Dashboard Widgets
│   ├── DashboardPage.tsx      # Main dashboard container
│   ├── StatsCards.tsx         # 4-stat overview
│   ├── UpcomingDeadlines.tsx  # Deadline list
│   ├── PriorityList.tsx       # Ranked tasks
│   ├── ProgressOverview.tsx   # Pie chart + stats
│   ├── QuickActions.tsx       # Action shortcuts
│   └── PredictiveAlerts.tsx   # Weak areas
│
└── assignments/               # Assignment Management
    ├── AssignmentsPage.tsx    # List/Grid view
    ├── AssignmentCard.tsx     # Assignment preview
    ├── AssignmentDetail.tsx   # Full assignment view
    ├── AssignmentForm.tsx     # Create/Edit form
    ├── AssignmentFilters.tsx  # Filter controls
    └── SourceBadge.tsx        # Source indicator
```

## Common Component API

### Button
```tsx
<Button
  variant="primary"           // primary | secondary | danger | ghost
  size="md"                   // sm | md | lg
  loading={false}
  disabled={false}
  onClick={handleClick}
  className="custom-class"
>
  Click me
</Button>
```

### Card
```tsx
<Card
  variant="glass"             // glass | elevated | outline
  className="custom-padding"
>
  Content goes here
</Card>
```

### Badge
```tsx
<Badge 
  variant="status"            // status | priority | source | success
  className="custom"
>
  Label
</Badge>
```

### Modal
```tsx
<Modal
  isOpen={true}
  title="Modal Title"
  onClose={handleClose}
  size="md"                   // sm | md | lg
>
  Modal content
</Modal>
```

### ProgressBar
```tsx
<ProgressBar
  value={65}                  // 0-100
  size="md"                   // sm | md | lg
  animated={true}
/>
```

## Dashboard Components

### StatsCards
Displays 4 key metrics with icons and trends.

```tsx
<StatsCards />
```

Props: None (uses Redux state)

### UpcomingDeadlines
Shows upcoming assignments sorted by deadline.

```tsx
<UpcomingDeadlines assignments={assignments} />
```

### PriorityList
Ranked task list with visual priority indicators.

```tsx
<PriorityList assignments={assignments} />
```

### ProgressOverview
Pie chart with completion statistics.

```tsx
<ProgressOverview />
```

## Assignment Components

### AssignmentsPage
Main assignments view with filters, sorting, and view mode toggle.

```tsx
<AssignmentsPage />
```

Features:
- List/Grid view toggle
- Advanced filtering
- Dynamic sorting
- Responsive layout

### AssignmentCard
Compact assignment preview card.

```tsx
<AssignmentCard assignment={assignment} />
```

Shows:
- Title, subject, description
- Status, source, deadline
- AI generated badge
- Click to view details

### AssignmentDetail
Full assignment view with versions, feedback, grades.

```tsx
<AssignmentDetail />
```

Uses URL param: `/assignments/:id`

### AssignmentForm
Create/edit assignment with validation.

```tsx
<AssignmentForm
  assignment={existingAssignment}
  onSubmit={handleSubmit}
/>
```

### AssignmentFilters
Filter controls for assignments.

```tsx
<AssignmentFilters />
```

Filters:
- Subject
- Status
- Priority
- Date range
- Search text

## Authentication Components

### LoginPage
Full login screen with Google OAuth and email/password.

```tsx
<LoginPage />
```

Features:
- Google Sign-In button
- Email/password input
- Error messages
- Responsive design

### GoogleAuthButton
Embed Google Sign-In anywhere.

```tsx
<GoogleAuthButton
  onSuccess={credential => handleLogin(credential)}
  onError={error => handleError(error)}
  loading={isLoading}
/>
```

### ProtectedRoute
Wrap components to require authentication.

```tsx
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```

## Layout Components

### AppLayout
Main application shell.

```tsx
<AppLayout>
  {children}
</AppLayout>
```

Contains:
- Sidebar (collapsible)
- Header (search, notifications, user menu)
- Mobile nav (bottom on mobile)
- Content area

### Sidebar
Left navigation menu.

```tsx
<Sidebar isOpen={true} />
```

Navigation items:
- Dashboard
- Assignments
- AI Assistant
- Analytics
- Schedule
- Study Materials
- Collaboration
- Settings

### Header
Top bar with search and user controls.

```tsx
<Header />
```

Features:
- Search bar (debounced)
- Notifications bell
- User menu
- Theme toggle

## Page Components (in src/pages/)

### AIGeneratorPage
Mode selector + generation form.

```tsx
<AIGeneratorPage />
```

Modes:
- Tutor (guidance only)
- Draft (starting point)
- Full Solution (complete)

### AnalyticsPage
Charts and performance analytics.

```tsx
<AnalyticsPage />
```

Shows:
- Grade trends (line chart)
- Subject breakdown (bar chart)
- Weak areas (list)
- Stats cards

### SchedulePage
Calendar and workload view.

```tsx
<SchedulePage />
```

Features:
- Date picker
- Daily tasks
- Workload analysis
- Overdue tracking

### StudyPage
Flashcards, quizzes, guides.

```tsx
<StudyPage />
```

Tabs:
- Flashcards
- Quizzes
- Study Guides

### CollaborationPage
Study groups and resources.

```tsx
<CollaborationPage />
```

Features:
- Group creation
- Member management
- Chat (foundation)
- Resource sharing

### SettingsPage
User preferences and integrations.

```tsx
<SettingsPage />
```

Tabs:
- Profile
- Notifications
- Theme
- Integrations

## Component Props & Types

All components are fully typed with TypeScript.

### Common Props Pattern
```tsx
interface ComponentProps {
  // Data
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  
  // Callbacks
  onClick?: () => void;
  onClose?: () => void;
  onChange?: (value: any) => void;
  
  // Variants
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  
  // Children
  children?: React.ReactNode;
}
```

## Styling Patterns

### Tailwind Classes Used
- Colors: slate, blue, purple, emerald, amber, red, etc.
- Opacity: /5, /10, /20, /30, /50
- Spacing: px-3, py-2, gap-2, mb-4, etc.
- Effects: backdrop-blur, shadow, rounded-lg
- States: hover:, focus:, active:, dark:

### Glass Morphism
```tsx
className="backdrop-blur border border-white/10 bg-white/5 rounded-xl"
```

### Dark Mode
```tsx
className="dark:bg-slate-800 dark:text-white"
```

## Animation Classes

Pre-defined in Tailwind config:
- `animate-fade-in` - Fade in 0.3s
- `animate-slide-up` - Slide up 0.3s
- `animate-slide-down` - Slide down 0.3s
- `animate-scale-in` - Scale in 0.2s
- `animate-spin-slow` - Slow spin
- `animate-pulse-soft` - Soft pulse

## Responsive Design

Breakpoints used:
- `sm:` - 640px
- `md:` - 768px
- `lg:` - 1024px

Example:
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {items}
</div>
```

## Using Redux with Components

```tsx
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { fetchAssignments } from '../store/slices/assignmentSlice';

export const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector(
    state => state.assignments
  );
  
  useEffect(() => {
    dispatch(fetchAssignments());
  }, [dispatch]);
  
  return (
    <div>
      {loading && <Spinner />}
      {items.map(item => <Item key={item.id} {...item} />)}
    </div>
  );
};
```

## Error Handling

Components include error boundaries and error states:

```tsx
{error && (
  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
    <p className="text-red-400 text-sm">{error}</p>
  </div>
)}
```

## Accessibility

- Semantic HTML (button, input, label, etc.)
- ARIA labels on interactive elements
- Keyboard navigation support
- Focus indicators visible
- Color contrast >4.5:1

## Best Practices

1. **Props**: Keep components pure with well-defined props
2. **Types**: Always use TypeScript interfaces
3. **Hooks**: Use custom hooks for logic reuse
4. **Redux**: Dispatch actions in useEffect
5. **Styling**: Use Tailwind utility classes
6. **Responsive**: Test on mobile, tablet, desktop
7. **Performance**: Use React.memo for expensive components
8. **Accessibility**: Include alt text, aria labels, keyboard support

---

All components are production-ready and follow React best practices!
