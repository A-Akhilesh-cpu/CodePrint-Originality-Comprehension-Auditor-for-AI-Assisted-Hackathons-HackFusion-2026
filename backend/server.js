import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import auditRoutes from './routes/auditRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Routes
app.use('/api', auditRoutes);

// Root health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Codeprint Forensics API',
    edition: 'HackFusion 2026',
    timestamp: new Date().toISOString()
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 Codeprint API Server running on port ${PORT}`);
  console.log(`🛡️  Originality & Comprehension Auditor Engine active`);
  console.log(`📍 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`=================================================`);
});
