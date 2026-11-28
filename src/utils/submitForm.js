/**
 * Sends a form's named fields to the send-form function.
 * @param {"contact"|"audit"} formName
 * @param {HTMLFormElement} formElement
 * @returns {Promise<void>} Rejects if the submission is not accepted
 */
const submitForm = async (formName, formElement) => {
  const response = await fetch("/.netlify/functions/send-form", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      form: formName,
      fields: Object.fromEntries(new FormData(formElement)),
    }),
  })
  const result = await response.json()
  if (!response.ok || !result.ok) throw new Error("Form submission failed")
}

export default submitForm
