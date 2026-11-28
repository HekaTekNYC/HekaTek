import {HONEYPOT_FIELD} from "../../utils/honeypotField.mjs"

import "./honeypot.scss"

/**
 * Hidden input that only bots are expected to fill.
 * @returns {JSX.Element}
 */
const Honeypot = () => (
  <div className="honeypot" aria-hidden="true">
    <input
      type="text"
      name={HONEYPOT_FIELD}
      tabIndex="-1"
      autoComplete="off"
      data-1p-ignore="true"
      data-lpignore="true"
    />
  </div>
)

export default Honeypot
