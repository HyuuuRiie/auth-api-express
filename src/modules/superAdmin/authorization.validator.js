const { z }    = require('zod');
const AppError = require('../../shared/utils/AppError');

const grantRoleSchema = z.object({
  roleId: z
    .number({ required_error: 'roleId wajib diisi' })
    .int('roleId harus berupa angka bulat')
    .positive('roleId harus lebih dari 0'),
});

const grantPermissionSchema = z.object({
  module: z
    .string({ required_error: 'module wajib diisi' })
    .min(1, 'module wajib diisi'),

  action: z
    .string({ required_error: 'action wajib diisi' })
    .min(1, 'action wajib diisi'),
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const errors = result.error?.errors?.map(e => e.message) ?? ['Validasi gagal'];
    return next(new AppError('Validasi gagal', 422, errors));
  }
  req.body = result.data;
  next();
};

module.exports = {
  validateGrantRole:       validate(grantRoleSchema),
  validateGrantPermission: validate(grantPermissionSchema),
};
