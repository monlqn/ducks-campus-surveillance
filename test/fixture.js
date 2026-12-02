// A tiny model that exercises every engine path, independent of the real js/model.js.
const r = { why: 'w', evidence: ['k'], assumptions: 'a', limitations: 'l', owner: 'unassigned' };
const K = ['EQ', 'GV', 'SU', 'PR', 'SA', 'CS', 'EF'];

export const fixture = {
  baseline: 50,
  indicators: K.map((key) => ({ key, name: key, short: key, measures: key })),
  variables: [
    {
      id: 'coverage',
      label: 'Coverage',
      options: [
        { id: 'entrances', label: 'Entrances', effects: {}, rationale: r },
        { id: 'campus', label: 'Campus-wide', effects: { SA: -20, EF: 20 }, rationale: r },
      ],
    },
    {
      id: 'review',
      label: 'Review',
      options: [
        { id: 'auto', label: 'Automated', effects: { GV: -20 }, rationale: r },
        { id: 'semi', label: 'Semi', effects: {}, rationale: r },
      ],
    },
  ],
  interactions: [
    {
      id: 'I1',
      title: 'Coverage x review',
      pair: ['coverage', 'review'],
      branches: [
        { when: { coverage: ['campus'], review: ['auto'] }, effects: { EQ: -15 }, label: 'campus-wide, automated' },
        { when: { coverage: ['campus'] }, effects: { EQ: -5 }, label: 'campus-wide, any review' },
      ],
      rationale: r,
    },
  ],
  flags: [{ id: 'F1', when: { review: ['auto'] }, title: 'No oversight', body: 'b', evidence: ['k'] }],
  presets: [],
  defaults: { coverage: 'entrances', review: 'semi' },
};
