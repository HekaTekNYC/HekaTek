import {HONEYPOT_FIELD} from "../../src/utils/honeypotField.mjs"
import {TOO_FAST_STATUS} from "../../src/utils/tooFast.mjs"

// EmailJS settings
const EMAILJS_URL = "https://api.emailjs.com/api/v1.0/email/send"
const MAX_FIELD_LENGTH = 5000
const MIN_ELAPSED_MS = 3000

// Random-string filter
const FILTERED_FIELDS = ["from_name", "from_last_name", "message"]
const MIN_RANDOM_LENGTH = 12
const MIN_CASE_SWITCHES = 4

// Accepted forms
const FORMS = {
  contact: {
    serviceId: "service_k3llmpr",
    templateId: "template_333qtvl",
    fields: ["from_name", "from_last_name", "from_email", "message"],
    required: ["from_name", "from_last_name", "from_email", "message"],
  },
  audit: {
    serviceId: "service_z5mt0wl",
    templateId: "template_05i5woc",
    fields: [
      "from_name",
      "company",
      "from_email",
      "mobile",
      "referral",
      "website",
    ],
    required: ["from_name", "from_email", "mobile", "website"],
  },
}

/**
 * Builds a JSON response.
 * @param {number} status HTTP status code
 * @param {boolean} ok Whether the submission was accepted
 * @returns {Response}
 */
const reply = (status, ok) => Response.json({ok}, {status})

/**
 * Parses the request body as JSON.
 * @param {Request} request
 * @returns {Promise<object|null>} The body, or null if it is not valid JSON
 */
const readBody = async request => {
  try {
    return await request.json()
  } catch {
    return null
  }
}

/**
 * Keeps only the fields a form accepts, as trimmed strings.
 * @param {string[]} names Accepted field names
 * @param {object} input Submitted fields
 * @returns {Object<string, string>}
 */
const pickFields = (names, input) =>
  Object.fromEntries(
    names.map(name => [
      name,
      typeof input?.[name] === "string" ? input[name].trim() : "",
    ])
  )

/**
 * Checks required fields, field lengths and the email format.
 * @param {string[]} required Required field names
 * @param {Object<string, string>} fields
 * @returns {boolean}
 */
const isValid = (required, fields) =>
  required.every(name => fields[name]) &&
  Object.values(fields).every(value => value.length <= MAX_FIELD_LENGTH) &&
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.from_email)

/**
 * Detects one long run of letters that jumps from lower to upper case often.
 * @param {string} value
 * @returns {boolean}
 */
const looksRandom = value => {
  const text = value.normalize("NFC")
  return (
    text.length >= MIN_RANDOM_LENGTH &&
    /^\p{L}+$/u.test(text) &&
    (text.match(/\p{Ll}\p{Lu}/gu)?.length ?? 0) >= MIN_CASE_SWITCHES
  )
}

/**
 * Validates a form submission and relays it to EmailJS.
 * @param {Request} request
 * @returns {Promise<Response>}
 */
export default async request => {
  if (request.method !== "POST") return reply(405, false)

  const body = await readBody(request)
  if (!body || !Object.hasOwn(FORMS, body.form)) return reply(400, false)

  // Honeypot
  if (body.fields?.[HONEYPOT_FIELD]) {
    console.log("send-form: dropped, honeypot filled", body.form)
    return reply(200, true)
  }

  // Time check
  if (!(Number.isFinite(body.elapsedMs) && body.elapsedMs >= MIN_ELAPSED_MS)) {
    console.log("send-form: rejected, sent too fast", body.form)
    return reply(TOO_FAST_STATUS, false)
  }

  const {serviceId, templateId, fields: names, required} = FORMS[body.form]
  const fields = pickFields(names, body.fields)
  if (!isValid(required, fields)) return reply(400, false)

  // Random-string filter
  if (FILTERED_FIELDS.some(name => looksRandom(fields[name] ?? ""))) {
    console.log("send-form: dropped, random-looking text", body.form)
    return reply(200, true)
  }

  const {EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY} = process.env
  if (!EMAILJS_PUBLIC_KEY || !EMAILJS_PRIVATE_KEY) {
    console.error("send-form: EmailJS keys are not set")
    return reply(500, false)
  }

  // Send through EmailJS
  try {
    const response = await fetch(EMAILJS_URL, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: EMAILJS_PUBLIC_KEY,
        accessToken: EMAILJS_PRIVATE_KEY,
        template_params: fields,
      }),
    })
    if (response.ok) return reply(200, true)
    console.error("send-form: EmailJS returned", response.status)
  } catch (error) {
    console.error("send-form: EmailJS request failed", error.message)
  }
  return reply(502, false)
}
