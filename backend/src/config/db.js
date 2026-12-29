import mysql from "mysql2/promise";
const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
export const pool = mysql.createPool({ host: DB_HOST, port: DB_PORT || 3306, user: DB_USER, password: DB_PASSWORD, database: DB_NAME, decimalNumbers: true });
// MariaDB (XAMPP) returns JSON columns as text, so parse them
export const parseJson = (row) => {
  for (const key of ["options", "topics"])
    if (typeof row[key] === "string") row[key] = JSON.parse(row[key]);
  return row;
};
export const q = async (sql, args = []) => {
  const [result] = await pool.query(sql, args);
  if (Array.isArray(result)) result.forEach(parseJson);
  return result;
};
export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
