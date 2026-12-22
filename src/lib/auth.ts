/** Pure helpers for the auth forms — kept out of components for easy testing. */

export function validateAuthForm(email: string, password: string): string | null {
  if (!email.trim()) return 'Please enter your email.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return 'That email address looks off — mind checking it?'
  }
  if (password.length < 6) return 'Passwords need at least 6 characters.'
  return null
}

export function mapAuthError(message: string): string {
  if (/invalid login credentials/i.test(message)) {
    return "That email and password don't match. Give it another try?"
  }
  if (/email not confirmed/i.test(message)) {
    return 'Check your inbox first — the confirmation link unlocks sign in. 💌'
  }
  if (/already registered/i.test(message)) {
    return 'This email is already with us. Try signing in instead.'
  }
  if (/rate limit/i.test(message)) {
    return 'Too many tries in a short time — take a breather and try again shortly.'
  }
  return message || 'Something went wrong. Please try again.'
}
