// Unauthenticated endpoints that feed the public marketing website.
// The organization is fixed by server configuration (PUBLIC_ORGANIZATION_ID) - never by the request -
// and only a deliberately small set of fields is exposed or accepted.
const Joi = require('joi');
const config = require('../config');
const pool = require('../db/pool');
const { validate } = require('../middleware/validate');
const { newId } = require('../utils/helpers');
const { AppError } = require('../utils/AppError');

function organizationId() {
  if (!config.publicOrganizationId) {
    throw new AppError(503, 'The public website is not configured on this server', 'PUBLIC_SITE_NOT_CONFIGURED');
  }
  return config.publicOrganizationId;
}

/** Active courses, without fees or internal fields. */
async function listCourses() {
  const orgId = organizationId();
  const [rows] = await pool.query(
    `SELECT t.id, t.title, t.code, t.category, t.description, t.duration_weeks, t.thumbnail_url, t.syllabus_url
       FROM courses t
      WHERE t.organization_id = ? AND t.is_active = 1
      ORDER BY t.title ASC
      LIMIT 100`,
    [orgId]
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    code: r.code,
    category: r.category,
    description: r.description,
    durationWeeks: r.duration_weeks,
    thumbnailUrl: r.thumbnail_url,
    syllabusUrl: r.syllabus_url,
  }));
}

const enquirySchema = Joi.object({
  name: Joi.string().trim().min(2).max(200).required(),
  phone: Joi.string()
    .trim()
    .pattern(/^[0-9+()\-\s]{7,20}$/)
    .required()
    .messages({ 'string.pattern.base': 'phone must be a valid phone number' }),
  email: Joi.string().trim().email().max(255).allow('', null),
  courseId: Joi.string().trim().pattern(/^[A-Za-z0-9_-]{1,40}$/).allow('', null),
  message: Joi.string().trim().max(1000).allow('', null),
  // Honeypot: real visitors never see or fill this field; bots usually do.
  website: Joi.string().allow('', null).max(500),
});

/** Stores a website enquiry as a new lead for the CRM's counsellors. */
async function createEnquiry(body) {
  const orgId = organizationId();
  const data = validate(enquirySchema, body);

  if (data.website) return { received: true }; // bot: pretend success, store nothing

  // A visitor may only reference a course that is actually listed on the site.
  let courseId = null;
  let courseTitle = null;
  if (data.courseId) {
    const [courses] = await pool.query(
      'SELECT id, title FROM courses WHERE id = ? AND organization_id = ? AND is_active = 1',
      [data.courseId, orgId]
    );
    if (courses.length) {
      courseId = courses[0].id;
      courseTitle = courses[0].title;
    }
  }

  // Idempotent for double submits / retries: same phone within 24h is not stored twice.
  const [dupes] = await pool.query(
    `SELECT id FROM enquiries
      WHERE organization_id = ? AND phone = ? AND source = 'Website' AND created_at > (UTC_TIMESTAMP() - INTERVAL 1 DAY)
      LIMIT 1`,
    [orgId, data.phone]
  );
  if (dupes.length) return { received: true };

  const notes = [courseTitle ? `Interested in: ${courseTitle}` : null, data.message || null]
    .filter(Boolean)
    .join('\n');

  await pool.query(
    `INSERT INTO enquiries (id, organization_id, name, email, phone, course_id, source, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, 'Website', 'new', ?)`,
    [newId(), orgId, data.name, data.email || null, data.phone, courseId, notes || null]
  );
  return { received: true };
}

module.exports = { listCourses, createEnquiry };
