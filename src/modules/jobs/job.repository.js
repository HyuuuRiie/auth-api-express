const oracledb  = require('oracledb');
const { query } = require('../../shared/utils/db');

const JobRepository = {
  async findAll() {
    const result = await query(`
      SELECT job_id, job_title, min_salary, max_salary
      FROM   jobs
      ORDER  BY job_id
    `);
    return result.rows;
  },

  async findById(id) {
    const result = await query(
      `SELECT job_id, job_title, min_salary, max_salary
       FROM   jobs
       WHERE  job_id = :id`,
      { id }
    );
    return result.rows[0] || null;
  },

  async create(data) {
    const result = await query(
      `INSERT INTO jobs (job_id, job_title, min_salary, max_salary)
       VALUES (jobs_seq.NEXTVAL, :job_title, :min_salary, :max_salary)
       RETURNING job_id INTO :out_id`,
      {
        job_title:  data.job_title.trim(),
        min_salary: data.min_salary ?? null,
        max_salary: data.max_salary ?? null,
        out_id:     { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );
    const newId = result.outBinds.out_id[0];
    return this.findById(newId);
  },

  async update(id, data) {
    const result = await query(
      `UPDATE jobs
       SET    job_title  = :job_title,
              min_salary = :min_salary,
              max_salary = :max_salary
       WHERE  job_id     = :id`,
      {
        job_title:  data.job_title.trim(),
        min_salary: data.min_salary ?? null,
        max_salary: data.max_salary ?? null,
        id,
      }
    );
    if (result.rowsAffected === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const result = await query(
      `DELETE FROM jobs WHERE job_id = :id`,
      { id }
    );
    return result.rowsAffected > 0;
  },
};

module.exports = JobRepository;
