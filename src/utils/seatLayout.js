
// Builds a deck/row/seat layout from the bus kind.
// Sleeper buses have 36 berths: 18 lower + 18 upper.

export function buildLayout(kind, price) {
  if (kind === 'Seater') {
    const rows = Array.from(
      { length: 10 },
      (_, r) =>
        ['A', 'B', null, 'C', 'D'].map((c) =>
          c ? { id: `${r + 1}${c}`, price } : null
        )
    );

    return [{ name: 'Seater', sleeper: false, rows }];
  }

  let n = 0;

  const deck = (name, p) => ({
    name,
    sleeper: true,
    rows: Array.from(
      { length: 6 },
      () => [1, 2, null, 3].map((c) =>
        c ? { id: `${name[0]}${++n}`, price: p } : null
      )
    )
  });

  return [
    deck('Lower', price),
    deck('Upper', Math.max(price - 100, 100))
  ];
}

export const allSeats = (layout) =>
  layout.flatMap((d) => d.rows.flat().filter(Boolean));
