# School Management API

Node.js REST APIs for managing school data using Express.js and MySQL.

## Features
- **Add School** - Add new schools with name, address, latitude, and longitude
- **List Schools** - Retrieve schools sorted by proximity to user's location (Haversine formula)
- Input validation on all endpoints
- Proper error handling and HTTP status codes

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Distance Calculation:** Haversine formula

## Project Structure
```
myschool/
├── controllers/
│   └── schoolController.js   # API logic & Haversine formula
├── routes/
│   └── schoolRoutes.js       # Route definitions
├── db.js                     # MySQL connection & initialization
├── index.js                  # Express server entry point
├── .env                      # Environment variables
├── Dockerfile                # Docker deployment config
├── package.json
└── School_Management_API.postman_collection.json
```

## Setup & Run Locally

### Prerequisites
- Node.js (v16+)
- MySQL Server running locally

### Steps
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env`:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=school_management
   DB_PORT=3306
   PORT=3000
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### 1. Add School
- **URL:** `POST /addSchool`
- **Body (JSON):**
  ```json
  {
    "name": "Delhi Public School",
    "address": "Sector 24, Mathura Road, New Delhi",
    "latitude": 28.5355,
    "longitude": 77.3910
  }
  ```
- **Success Response (201):**
  ```json
  {
    "status": "success",
    "message": "School added successfully!",
    "data": { "id": 1, "name": "Delhi Public School", ... }
  }
  ```

### 2. List Schools
- **URL:** `GET /listSchools?latitude=28.6139&longitude=77.2090`
- **Success Response (200):**
  ```json
  {
    "status": "success",
    "message": "Found 3 school(s).",
    "userLocation": { "latitude": 28.6139, "longitude": 77.209 },
    "data": [ { "name": "...", "distance": 6.56 }, ... ]
  }
  ```

## Postman Collection
Import `School_Management_API.postman_collection.json` into Postman to test all endpoints.

## Deployment
The API is deployed and live at: *(URL will be added after deployment)*
