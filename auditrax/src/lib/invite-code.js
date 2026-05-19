/**
 * Generate a unique alphanumeric invite code
 * @returns {string} - 8 character invite code
 */
export function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Validate invite code format
 * @param {string} code - Code to validate
 * @returns {boolean}
 */
export function isValidInviteCode(code) {
  return /^[A-Z0-9]{8}$/.test(code);
}
