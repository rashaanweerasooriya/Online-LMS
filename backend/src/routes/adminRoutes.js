const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const userController = require('../controllers/userController');
const organizationController = require('../controllers/organizationController');
const categoryController = require('../controllers/categoryController');
const courseController = require('../controllers/courseController');
const paymentController = require('../controllers/paymentController');
const settingsController = require('../controllers/settingsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  validateCreateUser,
  validateUpdateUser,
  validateUpdateUserStatus,
} = require('../validators/userValidator');
const {
  validateCreateOrganization,
  validateUpdateOrganization,
  validateUpdateOrganizationStatus,
} = require('../validators/organizationValidator');
const {
  validateCreateCategory,
  validateUpdateCategory,
  validateUpdateCategoryStatus,
} = require('../validators/categoryValidator');
const {
  validateCreateCourse,
  validateUpdateCourse,
  validateUpdateCourseStatus,
  validateAssignInstructor,
} = require('../validators/courseValidator');
const {
  validateCreateAdminPayment,
  validateRefundPayment,
  validateUpdatePaymentStatus,
} = require('../validators/paymentValidator');
const {
  validateUpdateSettings,
  validateUpdateSection,
  validateResetSettings,
} = require('../validators/settingsValidator');
const { ROLES } = require('../constants/roles');

const router = express.Router();

// Protect all /api/v1/admin/* endpoints for ADMIN users only
router.use(authenticate, authorize(ROLES.ADMIN));

// FE-03: Admin Dashboard
router.get('/dashboard', dashboardController.getAdminDashboard);

// FE-04: User Management
router.get('/users', userController.listUsers);
router.get('/users/:id', userController.getUserById);
router.post('/users', validateRequest(validateCreateUser), userController.createUser);
router.put('/users/:id', validateRequest(validateUpdateUser), userController.updateUser);
router.patch(
  '/users/:id/status',
  validateRequest(validateUpdateUserStatus),
  userController.updateUserStatus
);
router.delete('/users/:id', userController.deleteUser);

// FE-05: Organization Management
router.get('/organizations', organizationController.listOrganizations);
router.get('/organizations/:id', organizationController.getOrganizationById);
router.post(
  '/organizations',
  validateRequest(validateCreateOrganization),
  organizationController.createOrganization
);
router.put(
  '/organizations/:id',
  validateRequest(validateUpdateOrganization),
  organizationController.updateOrganization
);
router.patch(
  '/organizations/:id/status',
  validateRequest(validateUpdateOrganizationStatus),
  organizationController.updateOrganizationStatus
);
router.delete('/organizations/:id', organizationController.deleteOrganization);

// FE-07: Category Management
router.get('/categories', categoryController.listCategories);
router.get('/categories/:id', categoryController.getCategoryById);
router.post(
  '/categories',
  validateRequest(validateCreateCategory),
  categoryController.createCategory
);
router.put(
  '/categories/:id',
  validateRequest(validateUpdateCategory),
  categoryController.updateCategory
);
router.patch(
  '/categories/:id/status',
  validateRequest(validateUpdateCategoryStatus),
  categoryController.updateCategoryStatus
);
router.delete('/categories/:id', categoryController.deleteCategory);

// FE-06: Course Management & Instructor Assignment
router.get('/courses', courseController.listCourses);
router.get('/courses/:id', courseController.getCourseById);
router.post('/courses', validateRequest(validateCreateCourse), courseController.createCourse);
router.put('/courses/:id', validateRequest(validateUpdateCourse), courseController.updateCourse);
router.patch(
  '/courses/:id/status',
  validateRequest(validateUpdateCourseStatus),
  courseController.updateCourseStatus
);
router.patch(
  '/courses/:id/instructor',
  validateRequest(validateAssignInstructor),
  courseController.assignInstructor
);
router.delete('/courses/:id', courseController.deleteCourse);

// FE-08: Payment Management
router.get('/payments', paymentController.listAdminPayments);
router.get('/payments/:id', paymentController.getAdminPaymentDetails);
router.post(
  '/payments',
  validateRequest(validateCreateAdminPayment),
  paymentController.createAdminPayment
);
router.patch('/payments/:id/verify', paymentController.verifyPayment);
router.patch(
  '/payments/:id/refund',
  validateRequest(validateRefundPayment),
  paymentController.refundPayment
);
router.patch(
  '/payments/:id/status',
  validateRequest(validateUpdatePaymentStatus),
  paymentController.updatePaymentStatus
);

// FE-10: System Settings
router.get('/settings', settingsController.getAdminSettings);
router.put('/settings', validateRequest(validateUpdateSettings), settingsController.updateSettings);
router.patch(
  '/settings/:section',
  validateRequest(validateUpdateSection),
  settingsController.updateSection
);
router.post(
  '/settings/reset',
  validateRequest(validateResetSettings),
  settingsController.resetSettings
);

module.exports = router;