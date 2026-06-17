const { query } = require('../../shared/utils/db');

const AuthorizationRepository = {


  async findAllRoles() {
    const r = await query(
      `SELECT role_id, role_code, role_name, description
       FROM   roles
       WHERE  is_active = 1
       ORDER  BY role_name`
    );
    return r.rows;
  },



  async findUserById(userId) {
    const r = await query(
      `SELECT user_id, username, email
       FROM   users
       WHERE  user_id = :userId AND deleted_at IS NULL`,
      { userId }
    );
    return r.rows[0] || null;
  },

  async findRolesByUser(userId) {
    const r = await query(
      `SELECT r.role_id, r.role_code, r.role_name, ur.assigned_at, ur.assigned_by, ur.expires_at
       FROM   user_roles ur
       JOIN   roles      r ON r.role_id = ur.role_id
       WHERE  ur.user_id = :userId
       ORDER  BY ur.assigned_at`,
      { userId }
    );
    return r.rows;
  },

  async isRoleGrantedToUser(userId, roleId) {
    const r = await query(
      `SELECT 1 FROM user_roles WHERE user_id = :userId AND role_id = :roleId`,
      { userId, roleId }
    );
    return r.rows.length > 0;
  },

  async grantRoleToUser({ userId, roleId, assignedBy, expiresAt }) {
    await query(
      `INSERT INTO user_roles (user_id, role_id, assigned_by, expires_at)
       VALUES (:userId, :roleId, :assignedBy, :expiresAt)`,
      { userId, roleId, assignedBy: assignedBy || null, expiresAt: expiresAt || null }
    );
  },

  async revokeRoleFromUser(userId, roleId) {
    const r = await query(
      `DELETE FROM user_roles WHERE user_id = :userId AND role_id = :roleId`,
      { userId, roleId }
    );
    return r.rowsAffected > 0;
  },



  async findRoleById(roleId) {
    const r = await query(
      `SELECT role_id, role_code, role_name FROM roles WHERE role_id = :roleId`,
      { roleId }
    );
    return r.rows[0] || null;
  },


  async findDistinctModules() {
    const r = await query(`SELECT DISTINCT module FROM permissions ORDER BY module`);
    return r.rows.map(row => row.MODULE);
  },

  async findDistinctActions() {
    const r = await query(`SELECT DISTINCT action FROM permissions ORDER BY action`);
    return r.rows.map(row => row.ACTION);
  },

  async findPermissionByModuleAction(moduleName, action) {
    const r = await query(
      `SELECT permission_id, permission_code, module, action
       FROM   permissions
       WHERE  module = :moduleName AND action = :action`,
      { moduleName, action }
    );
    return r.rows[0] || null;
  },

  async findPermissionsByRole(roleId) {
    const r = await query(
      `SELECT p.permission_id, p.permission_code, p.module, p.action, rp.granted_at, rp.granted_by
       FROM   role_permissions rp
       JOIN   permissions      p ON p.permission_id = rp.permission_id
       WHERE  rp.role_id = :roleId
       ORDER  BY p.module, p.action`,
      { roleId }
    );
    return r.rows;
  },

  async isPermissionGrantedToRole(roleId, permissionId) {
    const r = await query(
      `SELECT 1 FROM role_permissions WHERE role_id = :roleId AND permission_id = :permissionId`,
      { roleId, permissionId }
    );
    return r.rows.length > 0;
  },

  async grantPermissionToRole({ roleId, permissionId, grantedBy }) {
    await query(
      `INSERT INTO role_permissions (role_id, permission_id, granted_by)
       VALUES (:roleId, :permissionId, :grantedBy)`,
      { roleId, permissionId, grantedBy: grantedBy || null }
    );
  },

  async revokePermissionFromRole(roleId, permissionId) {
    const r = await query(
      `DELETE FROM role_permissions WHERE role_id = :roleId AND permission_id = :permissionId`,
      { roleId, permissionId }
    );
    return r.rowsAffected > 0;
  },
};

module.exports = AuthorizationRepository;
