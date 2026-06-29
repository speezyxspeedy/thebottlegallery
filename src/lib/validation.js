const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  const cleanEmail = String(email || "").trim();
  if (!cleanEmail) return "Email is required.";
  if (!emailPattern.test(cleanEmail)) return "Enter a valid email address.";
  return "";
}

export function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  return "";
}

export function validateRequired(value, label) {
  if (!String(value || "").trim()) return `${label} is required.`;
  return "";
}

export function validatePasswordMatch(password, confirmPassword) {
  if (password !== confirmPassword) return "Passwords do not match.";
  return "";
}

export function firstError(...errors) {
  return errors.find(Boolean) || "";
}
