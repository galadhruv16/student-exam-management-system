# Backend Setup Guide for Student Exam Management System

## Prerequisites

- Node.js installed
- MongoDB Atlas account
- Project name on MongoDB: **Student-Management-System**

## Step-by-Step Setup Instructions

### 1. Configure MongoDB Connection

1. Open `server/.env` file
2. Replace the placeholder values in `MONGODB_URI`:

   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/Student-Management-System?retryWrites=true&w=majority
   ```

   Replace:

   - `<username>` - Your MongoDB username
   - `<password>` - Your MongoDB password
   - `<cluster-url>` - Your cluster URL (e.g., cluster0.xxxxx.mongodb.net)

   Example:

   ```
   MONGODB_URI=mongodb+srv://myuser:mypassword123@cluster0.abc123.mongodb.net/Student-Management-System?retryWrites=true&w=majority
   ```

### 2. Install Backend Dependencies

Open a terminal in the project root and run:

```bash
cd server
npm install
```

### 3. Seed the Database (Optional but Recommended)

This will add sample questions to your database:

```bash
npm run seed
```

### 4. Start the Backend Server

```bash
npm run dev
```

The server should start on http://localhost:5000

### 5. Update Frontend to Use Backend API

The frontend needs to be updated to fetch data from the backend instead of using mock data.

## API Endpoints

### Questions

- `GET /api/questions` - Get all questions (for students)
- `GET /api/questions/admin` - Get all questions with answers (for admin)
- `POST /api/questions` - Create a new question
- `PUT /api/questions/:id` - Update a question
- `DELETE /api/questions/:id` - Delete a question

### Results

- `GET /api/results` - Get all exam results
- `POST /api/results` - Submit exam answers
- `DELETE /api/results/:id` - Delete a result

### Health Check

- `GET /api/health` - Check server and database status

## Database Collections

The following collections will be created in your MongoDB database:

1. **questions** - Stores exam questions
2. **results** - Stores student exam submissions
3. **users** - (For future authentication implementation)

## Troubleshooting

### Connection Issues

- Verify your MongoDB connection string is correct
- Check that your IP address is whitelisted in MongoDB Atlas
- Ensure your username and password are correct

### Port Already in Use

If port 5000 is already in use, change the `PORT` in `.env` file

## Next Steps

After the backend is running, you need to:

1. Install axios in the frontend: `npm install axios`
2. Update the frontend components to use API calls instead of mock data
3. Create an API service file in the frontend
