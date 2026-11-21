import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { env } from './config/env';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import authRoutes from './modules/auth/auth.routes';
import rolesRoutes from './modules/roles/roles.routes';
import usersRoutes from './modules/users/users.routes';
import projectsRoutes from './modules/projects/projects.routes';
import sitesRoutes from './modules/sites/sites.routes';
import workersRoutes from './modules/workers/workers.routes';
import attendanceRoutes from './modules/attendance/attendance.routes';
import tasksRoutes from './modules/tasks/tasks.routes';
import payrollRoutes from './modules/payroll/payroll.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import equipmentRoutes from './modules/equipment/equipment.routes';
import materialsRoutes from './modules/materials/materials.routes';
import auditLogsRoutes from './modules/audit-logs/audit-logs.routes';
import reportsRoutes from './modules/reports/reports.routes';
import { AppError } from './utils/AppError';
import { ZodError } from 'zod';

export const app = express();

// Security headers
app.use(helmet());

// CORS - allow the frontend origin; credentials enabled for cookie-based refresh tokens
app.use(
  cors({
    origin: env.APP_URL,
    credentials: true,
  }),
);

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Request logging
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Global rate limiter (per IP)
const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// API index
const apiPrefix = env.API_PREFIX || '/api/v1';
app.get(apiPrefix, (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'BuildTrack API v1',
    data: {
      docs: '/api/docs',
      modules: [
        'auth', 'users', 'roles', 'projects', 'sites', 'workers',
        'attendance', 'tasks', 'payroll', 'payments', 'equipment',
        'materials', 'reports', 'audit-logs',
      ],
    },
  });
});

// Health check - useful for verifying the server is alive (Postman: GET /health)
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'BuildTrack API is running',
    data: { status: 'ok', env: env.NODE_ENV },
  });
});

// API routes
app.use(`${apiPrefix}/auth`, authRoutes);
app.use(apiPrefix, rolesRoutes);
app.use(`${apiPrefix}/users`, usersRoutes);
app.use(`${apiPrefix}/projects`, projectsRoutes);
app.use(`${apiPrefix}/sites`, sitesRoutes);
app.use(`${apiPrefix}/workers`, workersRoutes);
app.use(`${apiPrefix}/attendance`, attendanceRoutes);
app.use(`${apiPrefix}/tasks`, tasksRoutes);
app.use(`${apiPrefix}/payroll`, payrollRoutes);
app.use(`${apiPrefix}/payments`, paymentsRoutes);
app.use(`${apiPrefix}/equipment`, equipmentRoutes);
app.use(`${apiPrefix}/materials`, materialsRoutes);
app.use(`${apiPrefix}/audit-logs`, auditLogsRoutes);
app.use(`${apiPrefix}/reports`, reportsRoutes);

// Swagger / OpenAPI documentation
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (_req: Request, res: Response) => res.json(swaggerSpec));

// 404 handler for unknown routes
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler (must be the last middleware)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      code: err.code,
      details: err.details,
    });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.issues,
    });
    return;
  }
  console.error(err);
  const message = err instanceof Error ? err.message : 'Internal server error';
  res.status(500).json({ success: false, message });
});
