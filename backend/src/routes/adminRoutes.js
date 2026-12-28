const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  validateCreateUser,
  validateUpdateUser,
  validateUpdateUserStatus,
} = require('../validators/userValidator');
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

module.exports = router;