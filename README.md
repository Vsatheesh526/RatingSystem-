🏪 Store Rating Application

A full-stack web application that allows users to rate and review stores, with role-based access control for administrators, store owners, and regular users.

📋 Table of Contents

- [Features](-features)
- [Tech Stack](-tech-stack)
- [Project Structure](-project-structure)
- [Prerequisites](-prerequisites)
- [Installation](-installation)
- [Database Setup](-database-setup)
- [Running the Application](-running-the-application)
- [API Documentation](-api-documentation)
- [User Roles](-user-roles)
- [Environment Variables](-environment-variables)
- [Contributing](-contributing)
- [License](-license)

✨ Features

🔐 Authentication & Authorization
- **JWT-based authentication** with secure token management
- **Role-based access control** (Admin, Store Owner, User)
- **Password hashing** using bcryptjs
- **Protected routes** with automatic redirects

🏪 Store Management
- **Store registration** and profile management
- **Store listings** with search and filtering
- **Store details** with ratings and reviews
- **Store owner dashboard** for managing their stores

⭐ Rating System
- **1-5 star rating** system with comments
- **Unique ratings** (one per user per store)
- **Average rating calculation** with total count
- **Rating validation** and moderation

👥 User Management
- **User registration** and profile management
- **Admin user management** (create, update, delete users)
- **Password change** functionality
- **User dashboard** with activity history

📊 Dashboard & Analytics
- **Admin dashboard** with system overview
- **Store owner dashboard** with store analytics
- **User dashboard** with rating history
- **Real-time data** updates

🛠️ Tech Stack

Frontend
- **React 18.3.1** - Modern UI library
- **TypeScript 5.5.3** - Type-safe JavaScript
- **Vite 5.4.19** - Fast build tool
- **React Router DOM 7.8.1** - Client-side routing
- **Tailwind CSS 3.4.1** - Utility-first CSS
- **Lucide React 0.344.0** - Modern icons

Backend
- **Node.js** - JavaScript runtime
- **Express.js 5.1.0** - Web framework
- **MySQL2 3.14.3** - Database driver
- **JWT 9.0.2** - Authentication tokens
- **bcryptjs 3.0.2** - Password hashing
- **CORS 2.8.5** - Cross-origin requests

Development Tools
- **ESLint 9.9.1** - Code linting
- **PostCSS 8.4.35** - CSS processing
- **Concurrently 9.2.0** - Parallel command execution

📁 Project Structure

```
Rating_project/
├── src/                         # Frontend React application
│   ├── components/              # React components
│   │   ├── auth/                # Authentication components
│   │   ├── admin/               # Admin-specific components
│   │   ├── user/                # User-specific components
│   │   ├── store/               # Store owner components
│   │   └── common/              # Reusable UI components
│   ├── contexts/                # React Context providers
│   ├── services/                # API service layer
│   └── utils/                   # Utility functions
├── server/                      # Backend Node.js application
│   ├── config/                  # Database configuration
│   ├── middleware/              # Authentication middleware
│   ├── routes/                  # API route handlers
│   └── server.js                # Main server file
├── supabase/                    # Database migrations
│   └── migrations/              # SQL migration files
├── public/                      # Static assets
└── package.json                 # Project dependencies
```

📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn** package manager

🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Rating_project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=store_rating_db

   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here

   # Server Configuration
   PORT=3001
   ```

  🗄️ Database Setup

1. **Create MySQL database**
   ```sql
   CREATE DATABASE store_rating_db;
   ```

2. **Run database migrations**
   ```bash
   npm run setup-db
   ```

   This will create the necessary tables and insert sample data.

 Database Schema

The application uses three main tables:

- **users**: User accounts with role-based access
- **stores**: Store information and ratings
- **ratings**: User ratings and comments for stores

 🏃‍♂️ Running the Application

 Development Mode

Run both frontend and backend simultaneously:
```bash
npm run dev:full
```

Or run them separately:

**Backend only:**
```bash
npm run server
```

**Frontend only:**
```bash
npm run dev
```

 Production Build

1. **Build the frontend**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

 📚 API Documentation

 Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/signup` | User registration |
| GET | `/api/auth/me` | Get current user |

 User Management

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/api/users` | Get all users | Admin |
| POST | `/api/users` | Create user | Admin |
| PUT | `/api/users/password` | Update password | All |

 Store Management

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/api/stores` | Get all stores | All |
| POST | `/api/stores` | Create store | Admin/Store Owner |
| GET | `/api/stores/:id` | Get specific store | All |
| PUT | `/api/stores/:id` | Update store | Admin/Store Owner |

 Rating Management

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/api/ratings` | Get all ratings | All |
| POST | `/api/ratings` | Create rating | User |
| GET | `/api/ratings/store/:id` | Get store ratings | All |
| DELETE | `/api/ratings/:id` | Delete rating | User/Admin |

 Dashboard

| Method | Endpoint | Description | Role Required |
|--------|----------|-------------|---------------|
| GET | `/api/dashboard/admin` | Admin dashboard | Admin |
| GET | `/api/dashboard/store/:id` | Store dashboard | Store Owner |
| GET | `/api/dashboard/user` | User dashboard | User |

 👥 User Roles

 🔧 Administrator
- **Full system access**
- **User management** (create, update, delete users)
- **Store oversight** and management
- **System analytics** and reporting
- **Database administration**

 🏪 Store Owner
- **Manage their stores** (create, update store information)
- **View store ratings** and analytics
- **Respond to customer feedback**
- **Store performance monitoring**

 👤 Regular User
- **Browse stores** and view ratings
- **Submit ratings** and comments
- **Manage personal profile**
- **View rating history**

🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | MySQL database host | localhost |
| `DB_PORT` | MySQL database port | 3306 |
| `DB_USER` | MySQL database username | - |
| `DB_PASSWORD` | MySQL database password | - |
| `DB_NAME` | MySQL database name | store_rating_db |
| `JWT_SECRET` | JWT signing secret | - |
| `PORT` | Server port | 3001 |

🧪 Testing

Run the linter to check code quality:
```bash
npm run lint
```

📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start frontend development server |
| `npm run server` | Start backend server |
| `npm run dev:full` | Start both frontend and backend |
| `npm run setup-db` | Initialize database with sample data |
| `npm run build` | Build frontend for production |
| `npm run lint` | Run ESLint for code quality |
| `npm run preview` | Preview production build |

🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) page for existing solutions
2. Create a new issue with detailed information
3. Contact the development team

🙏 Acknowledgments

- **React Team** for the amazing frontend framework
- **Express.js Team** for the robust backend framework
- **Tailwind CSS** for the utility-first CSS framework
- **MySQL** for the reliable database system


