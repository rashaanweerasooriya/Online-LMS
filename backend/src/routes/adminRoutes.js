const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const userController = require('../controllers/userController');
const organizationController = require('../controllers/organizationController');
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

module.exports = router;