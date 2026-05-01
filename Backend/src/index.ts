import express, { Request, Response } from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';
import superAdminRoutes from './routes/superadmin.routes.js';
import enrollmentRoutes from './routes/enrollment.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Log incoming requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/superadmin', superAdminRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// Health Check
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'CollegeApp Backend is running!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
