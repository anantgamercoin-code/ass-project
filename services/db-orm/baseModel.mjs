import db from "../../connection/db.mjs";

/**
 * BaseModel - Lightweight ORM layer for SQLite
 * Provides common database operations with flexible query options.
 */
export default class BaseModel {
  static table = "";
  static schema = {};
  static _initialized = false;

  /**
   * Ensure table exists (runs once)
   */
  static sync() {
    if (this._initialized) return;

    const columns = Object.entries(this.schema)
      .map(([key, type]) => `${key} ${type}`)
      .join(", ");

    const sql = `CREATE TABLE IF NOT EXISTS ${this.table} (${columns})`;
    db.prepare(sql).run();

    this._initialized = true;
  }

  /**
   * Build WHERE clause dynamically
   * @param {Object} where
   * @returns {{ clause: string, values: any[] }}
   */
  static _buildWhere(where = {}) {
    const keys = Object.keys(where);
    if (!keys.length) return { clause: "", values: [] };

    const clause = keys.map((key) => `${key} = ?`).join(" AND ");
    const values = Object.values(where);

    return { clause: `WHERE ${clause}`, values };
  }

  /**
   * Build SELECT query with options
   * @param {Object} options
   */
  static _buildSelect(options = {}) {
    const {
      where = {},
      attributes = "*",
      exclude = [],
      order = [],
      limit,
      offset,
    } = options;

    let columns = "*";

    if (Array.isArray(attributes)) {
      columns = attributes.join(", ");
    }

    if (exclude.length) {
      const allowed = Object.keys(this.schema).filter(
        (col) => !exclude.includes(col),
      );
      columns = allowed.join(", ");
    }

    const { clause, values } = this._buildWhere(where);

    let sql = `SELECT ${columns} FROM ${this.table} ${clause}`;

    if (order.length) {
      const orderClause = order.map(([col, dir]) => `${col} ${dir}`).join(", ");
      sql += ` ORDER BY ${orderClause}`;
    }

    if (limit) sql += ` LIMIT ${limit}`;
    if (offset) sql += ` OFFSET ${offset}`;

    return { sql, values };
  }

  /**
   * Insert single record
   * @param {Object} data
   */
  static create(data) {
    this.sync();

    const keys = Object.keys(data);
    const values = Object.values(data);

    const columns = keys.join(", ");
    const placeholders = keys.map(() => "?").join(", ");

    const result = db
      .prepare(
        `INSERT INTO ${this.table} (${columns}) VALUES (${placeholders})`,
      )
      .run(values);

    // Return the created record
    return this.findByPk(result.lastInsertRowid);
  }

  /**
   * Bulk insert
   * @param {Object[]} records
   */
  static bulkCreate(records = []) {
    this.sync();

    const insert = db.transaction((rows) => {
      const keys = Object.keys(rows[0]);
      const placeholders = keys.map(() => "?").join(", ");
      const stmt = db.prepare(
        `INSERT INTO ${this.table} (${keys.join(", ")}) VALUES (${placeholders})`,
      );

      for (const row of rows) {
        stmt.run(Object.values(row));
      }
    });

    insert(records);
  }

  /**
   * Find all records
   * @param {Object} options
   */
  static findAll(options = {}) {
    this.sync();

    const { sql, values } = this._buildSelect(options);
    return db.prepare(sql).all(values);
  }

  /**
   * Find one record
   * @param {Object} options
   */
  static findOne(options = {}) {
    this.sync();

    const { sql, values } = this._buildSelect({
      ...options,
      limit: 1,
    });

    return db.prepare(sql).get(values);
  }

  /**
   * Find by primary key
   * @param {number} id
   */
  static findByPk(id) {
    this.sync();
    return db.prepare(`SELECT * FROM ${this.table} WHERE id = ?`).get(id);
  }

  /**
   * Update records
   * @param {Object} data
   * @param {Object} options
   */
  static update(data, options = {}) {
    this.sync();

    const keys = Object.keys(data);
    const values = Object.values(data);

    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const { clause, values: whereValues } = this._buildWhere(options.where);

    const sql = `UPDATE ${this.table} SET ${setClause} ${clause}`;

    return db.prepare(sql).run([...values, ...whereValues]);
  }

  /**
   * Delete records
   * @param {Object} options
   */
  static destroy(options = {}) {
    this.sync();

    const { clause, values } = this._buildWhere(options.where);
    const sql = `DELETE FROM ${this.table} ${clause}`;

    return db.prepare(sql).run(values);
  }
}
