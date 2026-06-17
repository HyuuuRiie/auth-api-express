const AuthorizationRepository = require('./authorization.repository');
const AppError = require('../../shared/utils/AppError');

const AuthorizationService = {

  // ── Halaman utama: data lengkap untuk render screen "Authorization" ──
  async getUserAuthorizationPage(userId) {
    const user = await AuthorizationRepository.findUserById(userId);
    if (!user) throw new AppError(`User dengan ID ${userId} tidak ditemukan`, 404);

    const [allRoles, userRoles, modules, actions] = await Promise.all([
      AuthorizationRepository.findAllRoles(),
      AuthorizationRepository.findRolesByUser(userId),
      AuthorizationRepository.findDistinctModules(),
      AuthorizationRepository.findDistinctActions(),
    ]);

    return {
      profile: {
        userId:   user.USER_ID,
        username: user.USERNAME,
        email:    user.EMAIL,
      },
      roles: {
        available: allRoles.map(r => ({
          roleId:   r.ROLE_ID,
          roleCode: r.ROLE_CODE,
          roleName: r.ROLE_NAME,
        })),
        granted: userRoles.map(r => ({
          roleId:     r.ROLE_ID,
          roleCode:   r.ROLE_CODE,
          roleName:   r.ROLE_NAME,
          assignedAt: r.ASSIGNED_AT,
          expiresAt:  r.EXPIRES_AT,
        })),
      },
      modulesPermission: {
        modules: modules,
        actions: actions,
      },
    };
  },

  // ── ROLE GRANTS ────────────────────────────────────────────────

  async grantRole(userId, roleId, assignedBy) {
    const [user, role] = await Promise.all([
      AuthorizationRepository.findUserById(userId),
      AuthorizationRepository.findRoleById(roleId),
    ]);
    if (!user) throw new AppError(`User dengan ID ${userId} tidak ditemukan`, 404);
    if (!role) throw new AppError(`Role dengan ID ${roleId} tidak ditemukan`, 404);

    const alreadyGranted = await AuthorizationRepository.isRoleGrantedToUser(userId, roleId);
    if (alreadyGranted) throw new AppError('Role sudah dimiliki user ini', 409);

    await AuthorizationRepository.grantRoleToUser({ userId, roleId, assignedBy });
    return AuthorizationRepository.findRolesByUser(userId);
  },

  async revokeRole(userId, roleId) {
    const granted = await AuthorizationRepository.isRoleGrantedToUser(userId, roleId);
    if (!granted) throw new AppError('Role tidak ditemukan pada user ini', 404);

    await AuthorizationRepository.revokeRoleFromUser(userId, roleId);
    return AuthorizationRepository.findRolesByUser(userId);
  },

  // ── MODULES PERMISSION (per role) ─────────────────────────────

  async getRolePermissions(roleId) {
    const role = await AuthorizationRepository.findRoleById(roleId);
    if (!role) throw new AppError(`Role dengan ID ${roleId} tidak ditemukan`, 404);

    const permissions = await AuthorizationRepository.findPermissionsByRole(roleId);
    return permissions.map(p => ({
      permissionId:   p.PERMISSION_ID,
      permissionCode: p.PERMISSION_CODE,
      module:         p.MODULE,
      action:         p.ACTION,
      grantedAt:      p.GRANTED_AT,
    }));
  },

  async grantPermission(roleId, { module, action }, grantedBy) {
    const role = await AuthorizationRepository.findRoleById(roleId);
    if (!role) throw new AppError(`Role dengan ID ${roleId} tidak ditemukan`, 404);

    const permission = await AuthorizationRepository.findPermissionByModuleAction(module, action);
    if (!permission)
      throw new AppError(`Permission untuk module ${module} + action ${action} tidak ditemukan`, 404);

    const alreadyGranted = await AuthorizationRepository.isPermissionGrantedToRole(
      roleId, permission.PERMISSION_ID
    );
    if (alreadyGranted) throw new AppError('Permission sudah dimiliki role ini', 409);

    await AuthorizationRepository.grantPermissionToRole({
      roleId,
      permissionId: permission.PERMISSION_ID,
      grantedBy,
    });

    return AuthorizationService.getRolePermissions(roleId);
  },

  async revokePermission(roleId, permissionId) {
    const granted = await AuthorizationRepository.isPermissionGrantedToRole(roleId, permissionId);
    if (!granted) throw new AppError('Permission tidak ditemukan pada role ini', 404);

    await AuthorizationRepository.revokePermissionFromRole(roleId, permissionId);
    return AuthorizationService.getRolePermissions(roleId);
  },
};

module.exports = AuthorizationService;
