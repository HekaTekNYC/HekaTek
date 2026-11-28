import assert from "node:assert/strict"
import {beforeEach, test} from "node:test"

import handler from "../netlify/functions/send-form.mjs"

process.env.EMAILJS_PUBLIC_KEY = "test-public"
process.env.EMAILJS_PRIVATE_KEY = "test-private"

// Fake EmailJS
let sent = 0
globalThis.fetch = async () => {
  sent += 1
  return new Response("OK")
}
beforeEach(() => {
  sent = 0
})

const RANDOM = "EcbDujehWJOpmfFllpvwjzS"
const LEAD = {
  contact: {
    from_name: "Ann",
    from_last_name: "Lee",
    from_email: "ann@example.com",
    message: "I would like a website.",
  },
  audit: {
    from_name: "Ann",
    company: "Example",
    from_email: "ann@example.com",
    mobile: "5550100",
    referral: "Other",
    website: "example.com",
  },
}

/**
 * Submits a form and checks for success and whether it was sent on.
 * @param {"contact"|"audit"} form
 * @param {object} changes Fields to override
 * @param {boolean} delivered Whether EmailJS should be called
 */
const expectSubmission = async (form, changes, delivered) => {
  const response = await handler(
    new Request("http://localhost", {
      method: "POST",
      body: JSON.stringify({
        form,
        fields: {...LEAD[form], ...changes},
        elapsedMs: 5000,
      }),
    })
  )
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), {ok: true})
  assert.equal(sent, delivered ? 1 : 0)
}

// Real names
const NAMES = [
  "McDonald",
  "DeAndre",
  "MacKenzie-Smith",
  "O'Brien",
  "José",
  "Nguyễn",
  "Nguyễn".normalize("NFD"),
  "Xiaoming",
]
for (const name of NAMES) {
  for (const field of ["from_name", "from_last_name"]) {
    test(`delivers ${name} in ${field}`, () =>
      expectSubmission("contact", {[field]: name}, true))
  }
}

// Real messages
const MESSAGES = [
  "Interested",
  "https://www.example.com/Portfolio/ClientWork/NewSiteDesign?refId=aBcDeFgHiJ",
  `Our order code is ${RANDOM}`,
]
for (const message of MESSAGES) {
  test(`delivers message: ${message}`, () =>
    expectSubmission("contact", {message}, true))
}

// Unchecked fields
for (const field of ["company", "mobile", "website"]) {
  test(`ignores random text in ${field}`, () =>
    expectSubmission("audit", {[field]: RANDOM}, true))
}
test("ignores random text in the email address", () =>
  expectSubmission("contact", {from_email: `${RANDOM}@example.com`}, true))

// Random strings
for (const field of ["from_name", "from_last_name", "message"]) {
  test(`drops random text in ${field}`, () =>
    expectSubmission("contact", {[field]: RANDOM}, false))
}
test("drops random text in the audit form name", () =>
  expectSubmission("audit", {from_name: RANDOM}, false))
