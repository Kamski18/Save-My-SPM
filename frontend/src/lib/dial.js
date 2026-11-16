// Clockwise from 12 o'clock: 180° is half the paper, so a target dial reads the
// way a wall clock does. Pure so the pointer maths can be tested without a DOM.
export function marksAtAngle(angle, max) {
  const wrapped = ((angle % 360) + 360) % 360
  return Math.round((wrapped / 360) * max)
}
