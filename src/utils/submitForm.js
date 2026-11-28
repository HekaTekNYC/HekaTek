import {TOO_FAST_STATUS} from "./tooFast.mjs"

/**
 * Sends a form's named fields to the send-form function.
 * @param {"contact"|"audit"} formName
 * @param {HTMLFormElement} formElement
 * @param {number} renderedAt performance.now() value from the first render
 * @returns {Promise<void>} Rejects if not accepted, with tooFast set on the
 * error when it was sent too soon
 */
const submitForm = async (formName, formElement, renderedAt) => {
  const response = await fetch("/.netlify/functions/send-form", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      form: formName,
      fields: Object.fromEntries(new FormData(formElement)),
      elapsedMs: performance.now() - renderedAt,
    }),
  })
  if (response.status === TOO_FAST_STATUS) {
    throw Object.assign(new Error("Form sent too soon"), {tooFast: true})
  }
  const result = await response.json()
  if (!response.ok || !result.ok) throw new Error("Form submission failed")
}

export default submitForm
