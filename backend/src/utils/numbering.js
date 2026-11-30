// Human-readable sequential document numbers (student ids, invoice/receipt/certificate numbers).
// The next number is derived from the table under the caller's transaction (the organization row
// is locked so concurrent requests serialize); collisions with legacy/imported numbers are skipped
// by probing for the next free number.
const pad = (n, w) => String(n).padStart(w, '0');

const FORMATS = {
  student: { table: 'students', column: 'student_code', build: (p, y, n) => `${p}-${y}-${pad(n, 3)}` },
  invoice: { table: 'fee_invoices', column: 'invoice_number', build: (p, y, n) => `${p}-INV-${y}-${pad(n, 4)}` },
  receipt: { table: 'payments', column: 'receipt_number', build: (p, y, n) => `${p}-REC-${y}-${pad(n, 5)}` },
  certificate: {
    table: 'certificates',
    column: 'certificate_number',
    build: (p, y, n) => `${p}-CERT-${y}-${pad(n, 4)}`,
  },
  staff: { table: 'staff', column: 'staff_code', build: (p, y, n) => `${p}-STF-${pad(n, 3)}` },
};

async function nextNumber(conn, organizationId, kind) {
  const fmt = FORMATS[kind];
  const [[org]] = await conn.query('SELECT code_prefix FROM organizations WHERE id = ? FOR UPDATE', [
    organizationId,
  ]);
  const prefix = org.code_prefix;
  const year = new Date().getUTCFullYear();
  const [[{ total }]] = await conn.query(
    `SELECT COUNT(*) AS total FROM ${fmt.table} WHERE organization_id = ?`,
    [organizationId]
  );
  let n = total + 1;
  for (let i = 0; i < 1000; i += 1, n += 1) {
    const candidate = fmt.build(prefix, year, n);
    const [rows] = await conn.query(
      `SELECT 1 FROM ${fmt.table} WHERE organization_id = ? AND ${fmt.column} = ? LIMIT 1`,
      [organizationId, candidate]
    );
    if (rows.length === 0) return candidate;
  }
  throw new Error(`Unable to allocate a ${kind} number`);
}

module.exports = { nextNumber };
