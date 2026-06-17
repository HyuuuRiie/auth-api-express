const express = require('express');
const AuthorizationController = require('./authorization.controller');
const {
  validateGrantRole,
  validateGrantPermission,
} = require('./authorization.validator');
const authenticate = require('../../shared/middlewares/authenticate');
const authorize    = require('../../shared/middlewares/authorize');

const router = express.Router();

// Hanya SUPER_ADMIN / ADMIN yang boleh kelola authorization
const onlyAdmin = authorize.roles('SUPER_ADMIN', 'ADMIN');

/**
 * @route  GET /authorization/users/:userId
 * @desc   Data lengkap untuk render screen Authorization
 *         (profile, roles tersedia, role yang sudah dimiliki, modules, actions)
 * @access Private (Admin)
 */
router.get('/users/:userId', authenticate, onlyAdmin, AuthorizationController.getUserAuthPage);

/**
 * @route  POST /authorization/users/:userId/roles
 * @desc   Grant role ke user (panel "Roles" → tombol Select / Select All + Save)
 * @body   { roleId }
 * @access Private (Admin)
 */
router.post('/users/:userId/roles', authenticate, onlyAdmin, validateGrantRole, AuthorizationController.grantRole);

/**
 * @route  DELETE /authorization/users/:userId/roles/:roleId
 * @desc   Cabut role dari user
 * @access Private (Admin)
 */
router.delete('/users/:userId/roles/:roleId', authenticate, onlyAdmin, AuthorizationController.revokeRole);

/**
 * @route  GET /authorization/roles/:roleId/permissions
 * @desc   Daftar permission yang sudah dimiliki role (panel "Permissions")
 * @access Private (Admin)
 */
router.get('/roles/:roleId/permissions', authenticate, onlyAdmin, AuthorizationController.getRolePermissions);

/**
 * @route  POST /authorization/roles/:roleId/permissions
 * @desc   Grant permission ke role berdasarkan module + action
 *         (panel "Modules Permission" → pilih Modules + Actions → Select → Save)
 * @body   { module, action }
 * @access Private (Admin)
 */
router.post(
  '/roles/:roleId/permissions',
  authenticate, onlyAdmin, validateGrantPermission,
  AuthorizationController.grantPermission
);

/**
 * @route  DELETE /authorization/roles/:roleId/permissions/:permissionId
 * @desc   Cabut permission dari role
 * @access Private (Admin)
 */
router.delete(
  '/roles/:roleId/permissions/:permissionId',
  authenticate, onlyAdmin,
  AuthorizationController.revokePermission
);

module.exports = router;
