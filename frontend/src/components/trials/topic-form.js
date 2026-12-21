// Topics carry their form as "Form 4" or "Form 5".
export function formLabelOf(form, lang) {
  return lang === 'ms' ? String(form).replace(/^Form\b/, 'Tingkatan') : form
}
