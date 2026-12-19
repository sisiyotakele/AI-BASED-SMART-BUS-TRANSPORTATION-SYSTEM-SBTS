import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import { config, corsConfig } from '@/config';
import { sentryRequestHandler, sentryTracingHandler, sentryErrorHandler } from '@/config/sentry';
import { swaggerOptions } from '@/common/swagger';
import { errorResponse } from '@/common/response';
import { errorHandler } from '@/common/middleware/error.middleware';
import { requestIdMiddleware } from '@/common/middleware/request-id.middleware';
import { responseTimeMiddleware } from '@/common/middleware/response-time.middleware';
import { getSimpleHealth } from '@/common/health';

// Import modules
import { authRoutes } from '@/modules/auth';
import { usersRouter } from '@/modules/users/users.routes';
import { rbacRoutes } from '@/modules/rbac';
import { terminalRoutes } from '@/modules/terminals';
import { busRoutes } from '@/modules/buses';
import { driverRoutes } from '@/modules/drivers';
import { routesStopsRoutes } from '@/modules/routes-stops';
import { pricingRoutes } from '@/modules/pricing';
import { scheduleRoutes } from '@/modules/schedules';
import { shiftRoutes } from '@/modules/shifts';
import { busDriverAssignmentRoutes } from '@/modules/bus-driver-assignments';
import { busRouteAssignmentRoutes } from '@/modules/bus-route-assignments';
import { keyHandoverRoutes } from '@/modules/key-handovers';
import { tripRoutes } from '@/modules/trips';
import { trackingRoutes } from '@/modules/tracking';
import { incidentRoutes } from '@/modules/incidents';
import { notificationRoutes } from '@/modules/notifications';
import { aiPredictionRoutes } from '@/modules/ai-prediction';
import { aiIntegrationRoutes } from '@/modules/ai-integration';
import auditRoutes from '@/modules/audit/audit.routes';
import { dashboardRoutes } from '@/modules/dashboard';
import { reportingRoutes } from '@/modules/reporting';
import dispatchRoutes from '@/modules/dispatch/dispatch.routes';

// Optional dev routes (only if folder exists locally)
let devRoutes: any = null;
try {
  const devModule = require('@/modules/dev');
  devRoutes = devModule.devRoutes;
} catch (e) {
  // Dev module not found - skip it
}

const app = express();
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Middleware
app.set('trust proxy', 1);

// Sentry request handler must be the first middleware
app.use(sentryRequestHandler);

// Sentry tracing for performance monitoring
app.use(sentryTracingHandler);

app.use(requestIdMiddleware);
app.use(responseTimeMiddleware);
app.use(cors(corsConfig));
app.options('*', cors(corsConfig));
app.use(helmet());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Root welcome route
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to SBTS (Smart Bus Transportation System) API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: config.apiPrefix,
      auth: `${config.apiPrefix}/auth`,
      users: `${config.apiPrefix}/users`,
      rbac: `${config.apiPrefix}/rbac`,
      terminals: `${config.apiPrefix}/terminals`,
      buses: `${config.apiPrefix}/buses`,
      drivers: `${config.apiPrefix}/drivers`,
      routesStops: `${config.apiPrefix}/routes-stops`,
      pricing: `${config.apiPrefix}/pricing`,
      schedules: `${config.apiPrefix}/schedules`,
      shifts: `${config.apiPrefix}/shifts`,
      busDriverAssignments: `${config.apiPrefix}/bus-driver-assignments`,
      busRouteAssignments: `${config.apiPrefix}/bus-route-assignments`,
      keyHandovers: `${config.apiPrefix}/key-handovers`,
      trips: `${config.apiPrefix}/trips`,
      tracking: `${config.apiPrefix}/tracking`,
      incidents: `${config.apiPrefix}/incidents`,
      notifications: `${config.apiPrefix}/notifications`,
      aiPrediction: `${config.apiPrefix}/ai-prediction`,
      aiIntegration: `${config.apiPrefix}/ai-integration`,
      audit: `${config.apiPrefix}/audit`,
      dashboard: `${config.apiPrefix}/dashboard`,
      dispatch: `${config.apiPrefix}/dispatch`,
    },
    documentation: `${config.apiPrefix}/docs`,
  });
});

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json(getSimpleHealth());
});

// API prefix
const apiPrefix = config.apiPrefix;

// Authentication
app.use(`${apiPrefix}/auth`, authRoutes);

// Users
app.use(`${apiPrefix}/users`, usersRouter);

// Dashboard
app.use(`${apiPrefix}/dashboard`, dashboardRoutes);

// RBAC
app.use(`${apiPrefix}/rbac`, rbacRoutes);

// Terminals
app.use(`${apiPrefix}/terminals`, terminalRoutes);

// Buses
app.use(`${apiPrefix}/buses`, busRoutes);

// Drivers
app.use(`${apiPrefix}/drivers`, driverRoutes);

// Routes & Stops
app.use(`${apiPrefix}/routes-stops`, routesStopsRoutes);

// Pricing
app.use(`${apiPrefix}/pricing`, pricingRoutes);

// Schedules
app.use(`${apiPrefix}/schedules`, scheduleRoutes);

// Shifts
app.use(`${apiPrefix}/shifts`, shiftRoutes);

// Bus Driver Assignments
app.use(
  `${apiPrefix}/bus-driver-assignments`,
  busDriverAssignmentRoutes
);

// Bus Route Assignments
app.use(
  `${apiPrefix}/bus-route-assignments`,
  busRouteAssignmentRoutes
);

// Key Handovers
app.use(
  `${apiPrefix}/key-handovers`,
  keyHandoverRoutes
);

// Trips
app.use(
  `${apiPrefix}/trips`,
  tripRoutes
);

// Tracking (GPS)
app.use(
  `${apiPrefix}/tracking`,
  trackingRoutes
);

// Incidents
app.use(
  `${apiPrefix}/incidents`,
  incidentRoutes
);

// Notifications
app.use(
  `${apiPrefix}/notifications`,
  notificationRoutes
);

// AI Prediction
app.use(
  `${apiPrefix}/ai-prediction`,
  aiPredictionRoutes
);

// AI Integration
app.use(
  `${apiPrefix}/ai-integration`,
  aiIntegrationRoutes
);

// Audit Logs
app.use(
  `${apiPrefix}/audit`,
  auditRoutes
);

// Reports
app.use(
  `${apiPrefix}/reports`,
  reportingRoutes
);

// Dispatch
app.use(
  `${apiPrefix}/dispatch`,
  dispatchRoutes
);

// Development helpers (only loaded if dev folder exists locally)
if (devRoutes) {
  app.use(
    `${apiPrefix}/dev`,
    devRoutes
  );
}

// Swagger API Documentation
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// Test route to trigger Sentry error (for verification)
app.get('/debug-sentry', (_req: Request, _res: Response) => {
  throw new Error('Test Sentry error - this is intentional for testing');
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json(errorResponse('Endpoint not found', 'NOT_FOUND'));
});

// Sentry error handler must be before custom error handler
app.use(sentryErrorHandler);

// Global error handler (custom)
app.use(errorHandler);

export default app;