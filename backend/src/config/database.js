const {
  Pool,
  types,
} = require("pg");

/*
  Keep PostgreSQL DATE values as:
  YYYY-MM-DD

  This prevents calendar dates from
  becoming JavaScript UTC timestamps.
*/
types.setTypeParser(
  1082,
  (value) => value
);

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(
    process.env.DB_PORT
  ),
  database:
    process.env.DB_NAME,
  user:
    process.env.DB_USER,
  password:
    process.env.DB_PASSWORD,
});

pool.on("connect", () => {
  console.log(
    "Connected to PostgreSQL successfully."
  );
});

pool.on("error", (error) => {
  console.error(
    "Unexpected PostgreSQL error:",
    error
  );
});

module.exports = pool;