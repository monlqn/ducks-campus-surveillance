// The fictional people of the simulated day. None of them is real.
// Traits are internal data used by event rules; the interface never shows them as labels.
import type { Person } from './types';

const crowd = (id: string, name: string, role: Person['role'] = 'student'): Person => ({ id, name, role, named: false, traits: {} });

export const roster: Person[] = [
  // The named cast: these carry the events in the log.
  { id: 'ana', name: 'Ana R.', role: 'student', named: true, traits: {} },
  { id: 'ben', name: 'Ben T.', role: 'student', named: true, traits: { masked: true } },
  { id: 'carla', name: 'Carla D.', role: 'student', named: true, traits: { higherErrorGroup: true } },
  { id: 'dani', name: 'Dani S.', role: 'student', named: true, traits: { optedOut: true } },
  { id: 'eli', name: 'Eli V.', role: 'student', named: true, traits: {} },
  { id: 'gino', name: 'Gino P.', role: 'visitor', named: true, traits: { minor: true } },
  { id: 'hector', name: 'Hector L.', role: 'visitor', named: true, traits: {} },
  { id: 'ines', name: 'Ines C.', role: 'faculty', named: true, traits: {} },
  { id: 'paolo', name: 'Paolo G.', role: 'student', named: true, traits: {} },
  { id: 'rico', name: 'Rico V.', role: 'visitor', named: true, traits: {} },
  // The visitor, in seat 1: the student who walks onto campus.
  { id: 'you', name: 'You', role: 'student', named: true, traits: {} },

  // The crowd: counted, never singled out.
  crowd('joy', 'Joy M.'),
  crowd('rica', 'Rica B.'),
  crowd('migs', 'Migs A.'),
  crowd('liza', 'Liza F.'),
  crowd('nico', 'Nico Q.'),
  crowd('bea', 'Bea O.'),
  crowd('carlo', 'Carlo E.'),
  crowd('tin', 'Tin H.'),
  crowd('jomar', 'Jomar K.'),
  crowd('aira', 'Aira N.'),
  crowd('kenji', 'Kenji U.'),
  crowd('mae', 'Mae Y.'),
  crowd('rafa', 'Rafa J.'),
  crowd('lea', 'Lea W.'),
  crowd('dom', 'Dom Z.'),
  crowd('pia', 'Pia R.'),
  crowd('vince', 'Vince C.'),
  crowd('sam', 'Sam D.'),
  crowd('rose', 'Rose T.', 'faculty'),
  crowd('ed', 'Ed S.', 'staff'),
  crowd('nora', 'Nora V.', 'staff'),
];

/** How many people are counted in the crowd (not named in the log). */
export function crowdSize(): number {
  return roster.filter((p) => !p.named).length;
}
