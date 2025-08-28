# JobTrek - Field Service Management Platform

## Project Overview

JobTrek is a comprehensive field service management platform designed to streamline job scheduling, contractor management, and client relationships. The platform provides a modern, intuitive interface for managing field service operations with real-time updates and efficient workflow management.

## Project Structure

This repository contains the **Frontend** application for JobTrek. The backend API is located in a separate repository.

### Frontend Features

- **Dashboard**: Overview of jobs, contractors, and key metrics
- **Job Management**: Create, edit, and track job assignments
- **Contractor Portal**: Manage contractor profiles and availability
- **Client Management**: Maintain client information and relationships
- **Smart Calendar**: Advanced scheduling and booking system
- **User Management**: Role-based access control and user administration
- **Invoice Management**: Generate and track invoices
- **Price Book**: Service catalog and pricing management
- **Reports & Analytics**: Comprehensive reporting and insights

## Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Modern component library
- **React Router** - Client-side routing
- **Axios** - HTTP client for API communication
- **React Query** - Data fetching and caching
- **Lucide React** - Beautiful icons

### Key Libraries
- **@tanstack/react-query** - Data fetching and state management
- **react-router-dom** - Navigation and routing
- **@radix-ui/react-*** - Accessible UI primitives
- **class-variance-authority** - Component variant management
- **clsx** - Conditional CSS classes

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Access to the JobTrek backend API

### Installation

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd jobtrek-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:5173`

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui components
│   ├── auth/           # Authentication components
│   ├── layout/         # Layout components
│   └── ...
├── pages/              # Page components
│   ├── dashboard/      # Dashboard pages
│   ├── auth/           # Authentication pages
│   └── ...
├── contexts/           # React contexts
├── hooks/              # Custom React hooks
├── lib/                # Utility libraries
├── types/              # TypeScript type definitions
└── store/              # State management
```

### Key Features

#### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Owner, Admin, VA, Contractor)
- Google OAuth integration
- Protected routes and components

#### Job Management
- Create and assign jobs to contractors
- Real-time status tracking
- Scheduling with calendar integration
- Job details and history

#### Contractor Management
- Contractor profiles and specializations
- Availability management
- Performance tracking
- Document management

#### Client Management
- Client profiles and contact information
- Service history
- Communication tools

#### Smart Calendar
- Interactive job scheduling
- Drag-and-drop functionality
- Conflict detection
- Resource allocation

## API Integration

The frontend communicates with the JobTrek backend API through RESTful endpoints:

- **Authentication**: `/api/auth/*`
- **Jobs**: `/api/jobs/*`
- **Contractors**: `/api/contractors/*`
- **Clients**: `/api/clients/*`
- **Users**: `/api/users/*`
- **Invoices**: `/api/invoices/*`
- **Price Book**: `/api/price-book/*`

## Deployment

### Production Build

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting provider

### Environment Variables

Make sure to set the following environment variables in production:

- `VITE_API_BASE_URL` - Backend API URL
- `VITE_GOOGLE_CLIENT_ID` - Google OAuth client ID

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support

For support and questions:
- Check the documentation in the backend repository
- Review the API endpoints and schemas
- Contact the development team

## License

This project is proprietary software. All rights reserved.

---

**JobTrek** - Streamlining field service management for the modern workforce.
