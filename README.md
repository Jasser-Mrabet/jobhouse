# 🚀 JobHouse - Freelance Job Platform

A full-stack freelance job platform that combines external API integration with local job posting capabilities.

## 📋 Project Overview

JobHouse is a modern web application that allows:
- **Freelancers** to browse jobs from Freelancer.com API and local hirers
- **Hirers** to post their own job opportunities
- **Real-time data synchronization** between external APIs and local database
- **Unified job display** with advanced filtering and search capabilities

## 🏗️ Technical Architecture

### Backend (NestJS + TypeORM + PostgreSQL)
- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT-based security
- **API Integration**: Freelancer.com API consumption
- **Architecture**: Modular microservices pattern

### Frontend (Ionic + Angular)
- **Framework**: Angular 17+ with Ionic 7
- **UI Components**: Ionic standalone components
- **State Management**: Reactive programming with RxJS
- **Responsive Design**: Mobile-first approach
- **PWA Ready**: Progressive Web App capabilities

## 🔌 API Integration Features

### External API Consumption
- **Freelancer.com Projects API**: Real-time job data
- **Freelancer.com Users API**: Freelancer directory
- **Pagination Support**: Efficient data loading
- **Error Handling**: Graceful fallback mechanisms

### Internal API Architecture
```
GET    /api/job-posts          # Get all jobs (public)
POST   /api/job-posts          # Create job (authenticated)
GET    /api/job-posts/my-jobs  # Get user's jobs (authenticated)
POST   /api/auth/login         # User authentication
POST   /api/auth/register      # User registration
GET    /api/jobs/freelancer    # Proxy to Freelancer.com API
```

## 🚀 Key Features

### For Freelancers
- Browse jobs from Freelancer.com API
- View locally posted jobs by hirers
- Advanced search and filtering
- Skills-based job matching
- Real-time job updates
- Freelancer directory integration

### For Hirers
- Post job opportunities
- Manage job listings
- Skills requirement specification
- Budget and timeline setting
- Job status tracking

### Technical Highlights
- **Data Aggregation**: Combines multiple data sources
- **Authentication**: Secure JWT-based auth system
- **Error Resilience**: Multiple fallback strategies
- **Performance**: Pagination and lazy loading
- **Scalability**: Modular architecture design

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v12+)
- Git

### Backend Setup
```bash
cd jobhouse/backend
npm install
cp .env.example .env
# Configure your .env file with database credentials
npm run start:dev
```

### Frontend Setup
```bash
cd jobhouse/frontend
npm install
ng serve
```

### Database Setup
```sql
-- Create database
CREATE DATABASE jobhouse;

-- The application will automatically create tables via TypeORM
```

## 📁 Project Structure

```
jobhouse/
├── backend/
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── jobs/           # External API integration
│   │   ├── job-posts/      # Local job management
│   │   ├── user/           # User management
│   │   └── main.ts         # Application entry point
│   ├── .env                # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── freelancer/ # Freelancer dashboard
│   │   │   ├── jobseeker/  # Job posting form
│   │   │   └── services/   # API services
│   │   └── environments/   # Environment configs
│   └── package.json
└── README.md
```

## 🔧 Environment Variables

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=jobhouse
JWT_SECRET=your_jwt_secret
ACCESS_TOKEN_VALIDITY_DURATION_IN_SEC=3600
FREELANCER_API_KEY=your_api_key_optional
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/update-password` - Password update

### Job Management
- `GET /api/job-posts` - Get all jobs (public)
- `POST /api/job-posts` - Create job (authenticated)
- `GET /api/job-posts/my-jobs` - Get user's jobs (authenticated)

### External API Proxy
- `GET /api/jobs/freelancer` - Freelancer.com jobs proxy

## 🚀 Deployment

### Backend Deployment
```bash
cd backend
npm run build
npm run start:prod
```

### Frontend Deployment
```bash
cd frontend
ng build --prod
# Deploy the dist/ folder to your hosting service
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm run test
npm run test:e2e
```

### Frontend Tests
```bash
cd frontend
ng test
ng e2e
```

## 📱 Mobile Development

This project is built with Ionic, making it ready for mobile deployment:

```bash
# Add mobile platforms
ionic capacitor add android
ionic capacitor add ios

# Build for mobile
ionic capacitor build android
ionic capacitor build ios
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Jasser Mrabet**
- GitHub: [@Jasser-Mrabet](https://github.com/Jasser-Mrabet)

## 🙏 Acknowledgments

- Freelancer.com for providing the external API
- Ionic Framework for the mobile-ready UI components
- NestJS for the robust backend architecture
- Angular for the reactive frontend framework

## 📞 Support

If you have any questions or need help, please open an issue or contact the author.

---

**Built with ❤️ using NestJS, Angular, Ionic, and PostgreSQL**
