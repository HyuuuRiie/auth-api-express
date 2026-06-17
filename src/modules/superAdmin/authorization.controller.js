const AuthorizationService = require('./authorization.service');
const response             = require('../../shared/utils/response');

const AuthorizationController = {


  async getUserAuthPage(req, res, next) {
    try {
      const data = await AuthorizationService.getUserAuthorizationPage(Number(req.params.userId));
      return response.success(res, data, 'Data authorization berhasil diambil');
    } catch (err) { next(err); }
  },

  async grantRole(req, res, next) {
    try {
      const { roleId } = req.body;
      const assignedBy = req.user?.sub || null;
      const data = await AuthorizationService.grantRole(Number(req.params.userId), roleId, assignedBy);
      return response.success(res, data, 'Role berhasil ditambahkan ke user', 201);
    } catch (err) { next(err); }
  },

  async revokeRole(req, res, next) {
    try {
      const data = await AuthorizationService.revokeRole(
        Number(req.params.userId),
        Number(req.params.roleId)
      );
      return response.success(res, data, 'Role berhasil dicabut dari user');
    } catch (err) { next(err); }
  },

  async getRolePermissions(req, res, next) {
    try {
      const data = await AuthorizationService.getRolePermissions(Number(req.params.roleId));
      return response.success(res, data, 'Daftar permission role berhasil diambil');
    } catch (err) { next(err); }
  },


  async grantPermission(req, res, next) {
    try {
      const { module, action } = req.body;
      const grantedBy = req.user?.sub || null;
      const data = await AuthorizationService.grantPermission(
        Number(req.params.roleId), { module, action }, grantedBy
      );
      return response.success(res, data, 'Permission berhasil ditambahkan ke role', 201);
    } catch (err) { next(err); }
  },

  async revokePermission(req, res, next) {
    try {
      const data = await AuthorizationService.revokePermission(
        Number(req.params.roleId),
        Number(req.params.permissionId)
      );
      return response.success(res, data, 'Permission berhasil dicabut dari role');
    } catch (err) { next(err); }
  },
};

module.exports = AuthorizationController;
