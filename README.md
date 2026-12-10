# Airbnb Clone

A full-stack accommodation booking platform inspired by Airbnb, developed using the MERN stack. The application allows users to explore properties, search for stays, manage wishlists, and book accommodations.

## Project Overview

Airbnb Clone is a full-stack web development project designed to demonstrate practical implementation of modern web technologies.

The project focuses on building a complete accommodation booking platform with user authentication, property listings, booking management, reviews, maps integration, and host management.

### Objectives

- Develop a responsive accommodation booking platform.
- Implement user authentication and authorization.
- Build RESTful APIs for listings, bookings, and reviews.
- Integrate React frontend with MongoDB.
- Implement property search and filtering.
- Integrate interactive maps for property discovery.
- Develop booking management and host dashboard functionality.

## Technology Stack

### Frontend
- React 19
- Vite
- Tailwind CSS 4
- React Router DOM
- Axios
- Lucide React
- React Datepicker
- Leaflet
- React Leaflet

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### Development Tools
- Visual Studio Code
- Git and GitHub
- MongoDB Atlas
- Postman
- npm

## Project Structure

```text
AirBnb-Clone/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
└── README.md
```

## Features

### User Authentication
- User registration and login.
- Authentication context management.
- JWT-based authentication architecture.
- Protected routes.

### Property Listings
- Browse available accommodations.
- View property images and descriptions.
- Display location, ratings, and pricing.
- Category-based property discovery.

### Search and Filters
- Search properties by destination.
- Filter listings by categories.
- Explore different accommodation types.
- Responsive property listing grid.

### Wishlist
- Save favourite properties.
- Manage saved accommodations.
- Access saved listings through the wishlist.

### Booking Management
- Select check-in and check-out dates.
- Manage guest information.
- View booking details.
- Track reservations.

### Reviews and Ratings
- Property review functionality.
- Guest feedback.
- Property rating management.

### Maps Integration
- Interactive property location maps.
- Location-based property discovery.
- Map markers for accommodations.

### Host Dashboard
- Property listing management.
- Booking management.
- Host-specific functionality.

*Note: Features are being implemented progressively. Some functionality may currently use mock data or frontend demonstrations.*

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Node.js (v18 or later)
- npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AirBnb-Clone
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

### 3. Environment Configuration

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Replace the placeholder values with your actual configuration.

Do not upload your `.env` file or expose sensitive credentials on GitHub.

### 4. Seed the Database

To populate the database with sample property data, run:

```bash
npm run seed
```

### 5. Start the Backend Server

```bash
npm run dev
```

If a development script is not configured:

```bash
node server.js
```

### 6. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## Database Models

The application uses MongoDB with Mongoose for database management.

| Model | Description |
|---|---|
| User | Stores user account information |
| Listing | Stores property details and accommodation information |
| Booking | Manages guest reservations |
| Review | Stores guest feedback and ratings |

## Development Roadmap

The project follows a five-module development approach.

| Module | Focus | Status |
|---|---|---|
| 1 | Backend Foundation | In Progress |
| 2 | Frontend: Listings and Search | In Progress |
| 3 | End-to-End Booking Flow | Planned / In Progress |
| 4 | Maps, Reviews and Host Dashboard | Planned |
| 5 | Deployment and Final Polish | Planned |

### Future Enhancements

- Complete frontend and backend integration.
- Replace mock data with live database records.
- Implement booking availability and conflict prevention.
- Complete interactive map integration.
- Add role-based guest and host dashboards.
- Improve responsive design and performance.
- Deploy the complete application.

## Testing

The application can be tested using:

- Postman for REST API testing.
- Browser Developer Tools for frontend debugging.
- MongoDB Atlas Data Explorer for database verification.

To generate a production frontend build:

```bash
cd frontend
npm run build
```

## Learning Outcomes

- Full-stack web application development.
- REST API development and integration.
- MongoDB database design and management.
- React component architecture.
- Authentication and authorization.
- Frontend and backend integration.
- Booking availability and conflict validation.
- Interactive map integration.
- Responsive web design.
- Application deployment.

## Author

**Nimisha Priyadarshi**

Computer Science and Design Student  
Full-Stack Developer

## Disclaimer

This project is developed for educational purposes and is inspired by Airbnb's accommodation booking platform. It is an independent project and is not affiliated with or officially associated with Airbnb, Inc.
