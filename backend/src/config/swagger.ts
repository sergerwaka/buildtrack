import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'BuildTrack API',
      version: '1.0.0',
      description:
        'Construction Site & Workforce Management System backend. Role-based access with SUPER_ADMIN, ADMIN and MANAGER roles.',
      contact: { name: 'BuildTrack' },
    },
    servers: [
      { url: `http://localhost:${env.PORT}${env.API_PREFIX}`, description: 'Local development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            code: { type: 'string' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 1 },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'firstName', 'lastName'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            phone: { type: 'string' },
            role: { type: 'string', enum: ['ADMIN', 'MANAGER'] },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            phone: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_ACTIVATION'] },
            role: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Project: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            code: { type: 'string' },
            description: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] },
            budget: { type: 'number' },
            spentAmount: { type: 'number' },
            progressPercent: { type: 'integer' },
            startDate: { type: 'string', format: 'date-time', nullable: true },
            endDate: { type: 'string', format: 'date-time', nullable: true },
          },
        },
        Site: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            code: { type: 'string' },
            address: { type: 'string' },
            city: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'COMPLETED'] },
            projectId: { type: 'string' },
          },
        },
        Worker: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            employeeCode: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            email: { type: 'string', nullable: true },
            phone: { type: 'string', nullable: true },
            jobTitle: { type: 'string' },
            specialization: { type: 'string', nullable: true },
            paymentRate: { type: 'number' },
            overtimeRate: { type: 'number' },
            employmentStatus: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'TERMINATED'] },
            siteId: { type: 'string', nullable: true },
          },
        },
        Attendance: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            workerId: { type: 'string' },
            siteId: { type: 'string' },
            date: { type: 'string', format: 'date' },
            status: { type: 'string', enum: ['PRESENT', 'ABSENT', 'LATE', 'LEAVE', 'HALF_DAY'] },
            checkInTime: { type: 'string', format: 'date-time', nullable: true },
            checkOutTime: { type: 'string', format: 'date-time', nullable: true },
            workingHours: { type: 'number', nullable: true },
            overtimeHours: { type: 'number', nullable: true },
          },
        },
        Task: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            description: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'ON_HOLD'] },
            priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
            dueDate: { type: 'string', format: 'date-time', nullable: true },
            progress: { type: 'integer' },
            siteId: { type: 'string' },
          },
        },
        Equipment: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            code: { type: 'string' },
            type: { type: 'string' },
            status: { type: 'string', enum: ['AVAILABLE', 'IN_USE', 'MAINTENANCE', 'RETIRED'] },
            siteId: { type: 'string', nullable: true },
          },
        },
        Material: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            code: { type: 'string' },
            unit: { type: 'string' },
            quantity: { type: 'number' },
            minStockLevel: { type: 'number' },
            siteId: { type: 'string', nullable: true },
          },
        },
        Payroll: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            periodStart: { type: 'string', format: 'date' },
            periodEnd: { type: 'string', format: 'date' },
            status: { type: 'string' },
            totalAmount: { type: 'number' },
            siteId: { type: 'string', nullable: true },
          },
        },
        Payment: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            workerId: { type: 'string' },
            amount: { type: 'number' },
            status: { type: 'string', enum: ['PENDING', 'PAID', 'PARTIAL', 'CANCELLED'] },
            method: { type: 'string', nullable: true },
            reference: { type: 'string', nullable: true },
            paidAt: { type: 'string', format: 'date-time', nullable: true },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Authentication & tokens' },
      { name: 'Users', description: 'User management' },
      { name: 'Roles', description: 'Roles & permissions' },
      { name: 'Projects', description: 'Construction projects' },
      { name: 'Sites', description: 'Construction sites' },
      { name: 'Workers', description: 'Workforce' },
      { name: 'Attendance', description: 'Attendance tracking' },
      { name: 'Tasks', description: 'Task management' },
      { name: 'Payroll', description: 'Payroll' },
      { name: 'Payments', description: 'Payments' },
      { name: 'Equipment', description: 'Equipment' },
      { name: 'Materials', description: 'Materials' },
      { name: 'Reports', description: 'Reports & analytics' },
      { name: 'Audit Logs', description: 'Audit logs' },
      { name: 'Health', description: 'Health check' },
    ],
    paths: {
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check',
          security: [],
          responses: { '200': { description: 'OK' } },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login',
          security: [],
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } },
          responses: { '200': { description: 'Tokens issued' }, '401': { description: 'Invalid credentials' } },
        },
      },
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a user (SUPER_ADMIN/ADMIN)',
          requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } } },
          responses: { '201': { description: 'Created' }, '403': { description: 'Forbidden' } },
        },
      },
      '/auth/refresh': {
        post: { tags: ['Auth'], summary: 'Refresh tokens', security: [], responses: { '200': { description: 'OK' } } },
      },
      '/auth/logout': {
        post: { tags: ['Auth'], summary: 'Logout', security: [], responses: { '200': { description: 'OK' } } },
      },
      '/auth/forgot-password': {
        post: { tags: ['Auth'], summary: 'Forgot password', security: [], responses: { '200': { description: 'OK' } } },
      },
      '/auth/reset-password': {
        post: { tags: ['Auth'], summary: 'Reset password', security: [], responses: { '200': { description: 'OK' } } },
      },
      '/auth/me': {
        get: { tags: ['Auth'], summary: 'Current user', responses: { '200': { description: 'OK' } } },
      },
      '/auth/change-password': {
        post: { tags: ['Auth'], summary: 'Change password', responses: { '200': { description: 'OK' } } },
      },
      '/users': {
        get: { tags: ['Users'], summary: 'List users', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Users'], summary: 'Create user', responses: { '201': { description: 'Created' } } },
      },
      '/users/{id}': {
        get: { tags: ['Users'], summary: 'Get user', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Users'], summary: 'Update user', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Users'], summary: 'Delete user (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/users/{id}/role': {
        patch: { tags: ['Users'], summary: 'Assign role', responses: { '200': { description: 'OK' } } },
      },
      '/users/{id}/status': {
        patch: { tags: ['Users'], summary: 'Change status', responses: { '200': { description: 'OK' } } },
      },
      '/roles': {
        get: { tags: ['Roles'], summary: 'List roles', responses: { '200': { description: 'OK' } } },
      },
      '/roles/{id}': {
        get: { tags: ['Roles'], summary: 'Get role', responses: { '200': { description: 'OK' } } },
      },
      '/permissions': {
        get: { tags: ['Roles'], summary: 'List permissions', responses: { '200': { description: 'OK' } } },
      },
      '/users/{userId}/permissions': {
        get: { tags: ['Roles'], summary: 'User permissions', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Roles'], summary: 'Grant permission', responses: { '201': { description: 'Created' } } },
        delete: { tags: ['Roles'], summary: 'Revoke permission', responses: { '200': { description: 'OK' } } },
      },
      '/projects': {
        get: { tags: ['Projects'], summary: 'List projects', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Projects'], summary: 'Create project', responses: { '201': { description: 'Created' } } },
      },
      '/projects/{id}': {
        get: { tags: ['Projects'], summary: 'Get project', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Projects'], summary: 'Update project', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Projects'], summary: 'Delete project (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/projects/{id}/manager': {
        patch: { tags: ['Projects'], summary: 'Assign manager', responses: { '200': { description: 'OK' } } },
      },
      '/projects/{id}/documents': {
        post: { tags: ['Projects'], summary: 'Upload document', responses: { '201': { description: 'Created' } } },
      },
      '/sites': {
        get: { tags: ['Sites'], summary: 'List sites', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Sites'], summary: 'Create site', responses: { '201': { description: 'Created' } } },
      },
      '/sites/{id}': {
        get: { tags: ['Sites'], summary: 'Get site', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Sites'], summary: 'Update site', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Sites'], summary: 'Delete site (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/sites/{id}/assignments': {
        get: { tags: ['Sites'], summary: 'List assignments', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Sites'], summary: 'Assign manager', responses: { '201': { description: 'Created' } } },
      },
      '/sites/{id}/assignments/{userId}': {
        delete: { tags: ['Sites'], summary: 'Remove manager', responses: { '200': { description: 'OK' } } },
      },
      '/sites/{id}/issues': {
        get: { tags: ['Sites'], summary: 'List issues', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Sites'], summary: 'Report issue', responses: { '201': { description: 'Created' } } },
      },
      '/sites/{id}/issues/{issueId}': {
        patch: { tags: ['Sites'], summary: 'Update issue', responses: { '200': { description: 'OK' } } },
      },
      '/workers': {
        get: { tags: ['Workers'], summary: 'List workers', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Workers'], summary: 'Create worker', responses: { '201': { description: 'Created' } } },
      },
      '/workers/{id}': {
        get: { tags: ['Workers'], summary: 'Get worker', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Workers'], summary: 'Update worker', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Workers'], summary: 'Delete worker (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/workers/{id}/status': {
        patch: { tags: ['Workers'], summary: 'Change employment status', responses: { '200': { description: 'OK' } } },
      },
      '/workers/{id}/site': {
        patch: { tags: ['Workers'], summary: 'Assign site', responses: { '200': { description: 'OK' } } },
      },
      '/attendance': {
        get: { tags: ['Attendance'], summary: 'List attendance', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Attendance'], summary: 'Record attendance', responses: { '201': { description: 'Created' } } },
      },
      '/attendance/{id}': {
        get: { tags: ['Attendance'], summary: 'Get attendance', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Attendance'], summary: 'Update attendance', responses: { '200': { description: 'OK' } } },
      },
      '/attendance/report': {
        get: { tags: ['Attendance'], summary: 'Daily report', responses: { '200': { description: 'OK' } } },
      },
      '/tasks': {
        get: { tags: ['Tasks'], summary: 'List tasks', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Tasks'], summary: 'Create task', responses: { '201': { description: 'Created' } } },
      },
      '/tasks/{id}': {
        get: { tags: ['Tasks'], summary: 'Get task', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Tasks'], summary: 'Update task', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Tasks'], summary: 'Delete task (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/tasks/{id}/assign': {
        post: { tags: ['Tasks'], summary: 'Assign worker', responses: { '201': { description: 'Created' } } },
      },
      '/tasks/{id}/assign/{workerId}': {
        delete: { tags: ['Tasks'], summary: 'Unassign worker', responses: { '200': { description: 'OK' } } },
      },
      '/payroll': {
        get: { tags: ['Payroll'], summary: 'List payroll', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Payroll'], summary: 'Create payroll (draft)', responses: { '201': { description: 'Created' } } },
      },
      '/payroll/generate': {
        post: { tags: ['Payroll'], summary: 'Generate payroll from attendance', responses: { '201': { description: 'Created' } } },
      },
      '/payroll/{id}': {
        get: { tags: ['Payroll'], summary: 'Get payroll', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Payroll'], summary: 'Update payroll', responses: { '200': { description: 'OK' } } },
      },
      '/payroll/{id}/report': {
        get: { tags: ['Payroll'], summary: 'Payroll report', responses: { '200': { description: 'OK' } } },
      },
      '/payments': {
        get: { tags: ['Payments'], summary: 'List payments', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Payments'], summary: 'Record payment', responses: { '201': { description: 'Created' } } },
      },
      '/payments/summary': {
        get: { tags: ['Payments'], summary: 'Payment summary', responses: { '200': { description: 'OK' } } },
      },
      '/payments/{id}': {
        get: { tags: ['Payments'], summary: 'Get payment', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Payments'], summary: 'Update payment', responses: { '200': { description: 'OK' } } },
      },
      '/equipment': {
        get: { tags: ['Equipment'], summary: 'List equipment', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Equipment'], summary: 'Create equipment', responses: { '201': { description: 'Created' } } },
      },
      '/equipment/{id}': {
        get: { tags: ['Equipment'], summary: 'Get equipment', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Equipment'], summary: 'Update equipment', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Equipment'], summary: 'Delete equipment (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/equipment/{id}/assign': {
        post: { tags: ['Equipment'], summary: 'Assign equipment', responses: { '201': { description: 'Created' } } },
      },
      '/equipment/{id}/assignments': {
        get: { tags: ['Equipment'], summary: 'List assignments', responses: { '200': { description: 'OK' } } },
      },
      '/materials': {
        get: { tags: ['Materials'], summary: 'List materials', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Materials'], summary: 'Create material', responses: { '201': { description: 'Created' } } },
      },
      '/materials/low-stock': {
        get: { tags: ['Materials'], summary: 'Low stock materials', responses: { '200': { description: 'OK' } } },
      },
      '/materials/{id}': {
        get: { tags: ['Materials'], summary: 'Get material', responses: { '200': { description: 'OK' } } },
        patch: { tags: ['Materials'], summary: 'Update material', responses: { '200': { description: 'OK' } } },
        delete: { tags: ['Materials'], summary: 'Delete material (soft)', responses: { '200': { description: 'OK' } } },
      },
      '/materials/{id}/transactions': {
        get: { tags: ['Materials'], summary: 'List transactions', responses: { '200': { description: 'OK' } } },
        post: { tags: ['Materials'], summary: 'Record transaction', responses: { '201': { description: 'Created' } } },
      },
      '/reports/dashboard': {
        get: { tags: ['Reports'], summary: 'Dashboard metrics', responses: { '200': { description: 'OK' } } },
      },
      '/reports/workers': {
        get: { tags: ['Reports'], summary: 'Workers report', responses: { '200': { description: 'OK' } } },
      },
      '/reports/projects': {
        get: { tags: ['Reports'], summary: 'Projects report', responses: { '200': { description: 'OK' } } },
      },
      '/reports/attendance': {
        get: { tags: ['Reports'], summary: 'Attendance report', responses: { '200': { description: 'OK' } } },
      },
      '/reports/payroll': {
        get: { tags: ['Reports'], summary: 'Payroll report', responses: { '200': { description: 'OK' } } },
      },
      '/reports/equipment': {
        get: { tags: ['Reports'], summary: 'Equipment report', responses: { '200': { description: 'OK' } } },
      },
      '/reports/materials': {
        get: { tags: ['Reports'], summary: 'Materials report', responses: { '200': { description: 'OK' } } },
      },
      '/reports/export': {
        get: { tags: ['Reports'], summary: 'Export report (PDF/CSV)', responses: { '200': { description: 'File' } } },
      },
      '/audit-logs': {
        get: { tags: ['Audit Logs'], summary: 'List audit logs', responses: { '200': { description: 'OK' } } },
      },
      '/audit-logs/{id}': {
        get: { tags: ['Audit Logs'], summary: 'Get audit log', responses: { '200': { description: 'OK' } } },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
