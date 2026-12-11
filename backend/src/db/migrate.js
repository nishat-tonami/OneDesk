// Brings an EXISTING database up to date without dropping anything. Safe to run more than once.
//   npm run db:migrate
// Adds what older databases are missing:
//   students.photo_path / photo_mime / signature_path / signature_mime
//   applications.certificate_type (+ its CHECK constraint)
// Uses the same .env settings as the server. To start from scratch instead, use: npm run db:reset
import 'dotenv/config';
import mysql from 'mysql2/promise';

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const db = process.env.DB_NAME;
const hasColumn = async (table, column) => {
  const [r] = await conn.query(
    'SELECT 1 FROM information_schema.columns WHERE table_schema = ? AND table_name = ? AND column_name = ?',
    [db, table, column]);
  return r.length > 0;
};
const hasConstraint = async (table, name) => {
  const [r] = await conn.query(
    'SELECT 1 FROM information_schema.table_constraints WHERE table_schema = ? AND table_name = ? AND constraint_name = ?',
    [db, table, name]);
  return r.length > 0;
};
const step = async (label, done, run) => {
  if (done) { console.log(`  ok       ${label}`); return; }
  await run();
  console.log(`  added    ${label}`);
};

try {
  console.log(`Migrating database "${db}"`);

  const studentCols = {
    photo_path: 'VARCHAR(255) NULL',
    photo_mime: 'VARCHAR(100) NULL',
    signature_path: 'VARCHAR(255) NULL',
    signature_mime: 'VARCHAR(100) NULL',
  };
  for (const [col, def] of Object.entries(studentCols)) {
    await step(`students.${col}`, await hasColumn('students', col),
      () => conn.query(`ALTER TABLE students ADD COLUMN ${col} ${def}`));
  }

  await step('applications.certificate_type', await hasColumn('applications', 'certificate_type'), async () => {
    await conn.query(`ALTER TABLE applications
      ADD COLUMN certificate_type ENUM('PROVISIONAL','ORIGINAL','DUPLICATE') NULL AFTER document_type`);
    // Existing certificate rows need a value before the CHECK can be added.
    await conn.query(`UPDATE applications SET certificate_type = 'ORIGINAL'
      WHERE document_type = 'CERTIFICATE' AND certificate_type IS NULL`);
  });
  await step('applications CHECK chk_applications_cert_type', await hasConstraint('applications', 'chk_applications_cert_type'),
    () => conn.query(`ALTER TABLE applications ADD CONSTRAINT chk_applications_cert_type
      CHECK ((document_type = 'CERTIFICATE') = (certificate_type IS NOT NULL))`));

  console.log('Done. Run "npm run seed" if you want the demo students to get their photo and signature.');
} finally {
  await conn.end();
}
