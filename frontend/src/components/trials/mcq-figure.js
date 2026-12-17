// What picture, if any, a trial question carries. Kept out of the component so
// the JSON shape is spelled out in one place and can be tested without a DOM.
export function figureOf(question) {
  const figure = question?.figure
  const optionFigure = question?.optionFigure
  if (optionFigure?.src) {
    const picture = {
      mode: 'options',
      src: optionFigure.src,
      alt: optionFigure.alt || `Empat pilihan bergambar bagi Soalan ${question?.n ?? ''}`.trim(),
    }
    // A question can carry a diagram above the strip of picture options.
    if (figure?.src) {
      picture.diagram = {
        src: figure.src,
        alt: figure.alt || `Rajah bagi Soalan ${question?.n ?? ''}`.trim(),
      }
    }
    return picture
  }
  if (figure?.src) {
    return {
      mode: 'figure',
      src: figure.src,
      alt: figure.alt || `Rajah bagi Soalan ${question?.n ?? ''}`.trim(),
    }
  }
  return { mode: 'none', src: null, alt: '' }
}

// Additional diagrams for a question printed with more than one picture in
// its stem. The first picture stays on `figure`; the rest live in `figures`.
export function extraFiguresOf(question) {
  return (question?.figures || [])
    .filter((item) => item?.src)
    .map((item, index) => ({
      src: item.src,
      alt: item.alt || `Rajah tambahan ${index + 2} bagi Soalan ${question?.n ?? ''}`.trim(),
    }))
}
