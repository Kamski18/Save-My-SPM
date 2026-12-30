// Usernames are the public identity everywhere in the app (challenges, uploads,
// author names). A Google account only gives us an email, and nobody wants their
// address on a scoreboard, so a fresh account gets a random handle that /account
// lets the reader change. Kept pure so it is cheap to test.
export function randomUsername() {
  const tail = Math.random().toString(36).slice(2, 7).padEnd(5, '0')
  return `player${tail}`
}

// Names that would pass for the people who run the site. The database refuses the
// same ones; change both together. "savemyspm" is the
// owner's own account, so it is not on the list.
const STAFF_NAME = /^(?:admin|administrator|moderator|mod|owner|staff|support|official|system|root|help|helpdesk|security|supabase)\d*$|^(?:admin|moderator|official|support|staff)_|_(?:admin|moderator|official|support|staff)$|savemyspm|savespm/

export function isReservedName(name) {
  const plain = String(name || '')
  return plain !== 'savemyspm' && (STAFF_NAME.test(plain) || /savemyspm|savespm/.test(plain.replace(/_/g, '')))
}

const COMMON = /^(?:password|passw0rd|kata ?laluan|qwerty|asdfgh|iloveyou|sayang|malaysia|savemyspm|abc|spm)[\d!@#._]*$|^(.)\1*$|^(?:0?123456789?0?|12345678|87654321|987654321|11223344|abcd1234|qwertyuiop|1q2w3e4r)$/

// What is wrong with a new password, as an error key, or ''.
export function passwordProblem(password, username = '') {
  const text = String(password || '')
  if (text.length < 8) return 'err_newPassword'
  const plain = text.toLowerCase()
  const name = String(username || '').toLowerCase()
  if (COMMON.test(plain) || (name && plain.replace(/[\d!@#._]+$/, '') === name.replace(/[\d_]+$/, '')) || plain === name) return 'err_easyPassword'
  return ''
}
