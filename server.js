import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import postRoutes from './routes/postRoutes.js';
import path from 'path'; // <-- Added for path handling
import { fileURLToPath } from 'url'; // <-- Added for path handling

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());

// Point this exactly to your uppercase 'Public' folder
app.use(express.static(path.join(__dirname, 'Public'))); 

// Connect Database
connectDB();

// API Routes Links
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

// Explicitly serve index.html when hitting the home route "/"
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'Public', 'index.html'));
});

// Test Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ message: "Server is running smoothly!" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server cruising on port ${PORT}`));