// An error meant for the student: `key` is its line in the locale files. The
// English message stays for logs and for pages that show it as it is.
export function saidError(message, key, values) {
  return Object.assign(new Error(message), { key, values })
}

// No connection, in the words of Chrome, Safari and Firefox.
const OFFLINE = /failed to fetch|load failed|networkerror/i

export const errorText = (error, t) => {
  if (error.key) return t(error.key, error.values)
  return OFFLINE.test(error.message) ? t('err_offline') : error.message
}
