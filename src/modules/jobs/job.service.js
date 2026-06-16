const JobRepository = require('./job.repository');
const JobsModel     = require('./job.model');
const AppError      = require('../../shared/utils/AppError');

const JobService = {
  async getAll() {
    return JobRepository.findAll();
  },

  async getById(id) {
    const job = await JobRepository.findById(id);
    if (!job) throw new AppError(`Job dengan ID ${id} tidak ditemukan`, 404);
    return job;
  },

  async create(data) {
    // Validasi tambahan salary
    if (data.min_salary && data.max_salary && Number(data.min_salary) > Number(data.max_salary)) {
      throw new AppError('Validasi gagal', 422, ['min_salary tidak boleh lebih besar dari max_salary']);
    }

    const { valid, errors } = JobsModel.validate(data);
    if (!valid) throw new AppError('Validasi gagal', 422, errors);

    return JobRepository.create(data);
  },

  async update(id, data) {
    await this.getById(id); // pastikan exists

    // Validasi tambahan salary
    if (data.min_salary && data.max_salary && Number(data.min_salary) > Number(data.max_salary)) {
      throw new AppError('Validasi gagal', 422, ['min_salary tidak boleh lebih besar dari max_salary']);
    }

    const { valid, errors } = JobsModel.validate(data);
    if (!valid) throw new AppError('Validasi gagal', 422, errors);

    return JobRepository.update(id, data);
  },

  async remove(id) {
    await this.getById(id); // pastikan exists
    const deleted = await JobRepository.remove(id);
    if (!deleted) throw new AppError('Gagal menghapus job', 500);
    return { job_id: id };
  },
};

module.exports = JobService;
