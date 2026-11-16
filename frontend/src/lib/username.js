// Usernames are the public identity everywhere in the app (challenges, uploads,
// author names). A Google account only gives us an email, and nobody wants their
// address on a scoreboard, so a fresh account gets a random handle that /account
// lets the reader change. Kept pure so it is cheap to test.
export function randomUsername() {
  const tail = Math.random().toString(36).slice(2, 7).padEnd(5, '0')
  return `player${tail}`
}
