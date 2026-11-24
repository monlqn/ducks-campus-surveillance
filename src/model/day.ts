// The simulated campus day: event rules over the same settings the model scores.
// Events illustrate what the cited rules describe, happening to one fictional person.
// They never change a score, and the same settings always give the same day.
import { matches } from './engine';
import { roster } from './roster';
import type { AlertSpec, Choice, Config, DayEvent, EventRule, Person } from './types';

const ILLUSTRATIVE = 'Illustrative: this shows what the cited rule describes, happening to one fictional person. It is not a prediction of how often it happens.';


// ---- Alerts: what the system flags, and what each operator call leads to ----
// One alert per person, shared by that person's review-variant events below. An event's own line is the automatic
// outcome (operator locked out, or not sampled); `outcomes` replace it when the operator decides. `truth` stays hidden
// from the operator until the end-of-day verdict.
const BEN: AlertSpec = {
  id: 'ben', truth: 'false', score: 0.87, kind: 'identity',
  outcomes: {
    confirm: { line: 'You confirm the match: Ben is held at Gate 2 as someone else and misses his first class.', outcome: 'harm', stamp: 'FALSE MATCH' },
    review: { line: 'You send it for review: a guard checks Ben\'s ID and clears him in a few minutes.', outcome: 'help', stamp: 'CLEARED' },
    dismiss: { line: 'You dismiss the alert: Ben walks on to class without knowing he was flagged.', outcome: 'help' },
  },
};
const CARLA: AlertSpec = {
  id: 'carla', truth: 'false', score: 0.79, kind: 'attendance',
  outcomes: {
    confirm: { line: 'You confirm the absence: Carla, sitting in class, is marked absent.', outcome: 'harm', stamp: 'MARKED ABSENT' },
    review: { line: 'You send it for review: Prof. Ines checks the room and marks Carla present.', outcome: 'help', stamp: 'CORRECTED' },
    dismiss: { line: 'You dismiss the alert: Carla is left marked present.', outcome: 'help' },
  },
};
const GINO: AlertSpec = {
  id: 'gino', truth: 'false', score: 0.82, kind: 'identity',
  outcomes: {
    confirm: { line: 'You confirm the match: a guard questions Gino, a teenager visiting his sister, in front of the canteen.', outcome: 'harm', stamp: 'MISIDENTIFIED' },
    review: { line: 'You send it for review: staff call his sister, and Gino is cleared over lunch.', outcome: 'help', stamp: 'CLEARED' },
    dismiss: { line: 'You dismiss the alert: Gino finishes his lunch.', outcome: 'help' },
  },
};
const HECTOR: AlertSpec = {
  id: 'hector', truth: 'false', score: 0.91, kind: 'watchlist',
  outcomes: {
    confirm: { line: 'You confirm the watchlist match: two guards stop Hector at Gate 3 in front of his son.', outcome: 'harm', stamp: 'WATCHLIST ALERT' },
    review: { line: 'You send it for review: a guard quietly checks Hector\'s ID, and he collects his son.', outcome: 'help', stamp: 'CLEARED' },
    dismiss: { line: 'You dismiss the alert: Hector collects his son at the gate.', outcome: 'help' },
  },
};
const YOU: AlertSpec = {
  id: 'you', truth: 'false', score: 0.88, kind: 'identity',
  outcomes: {
    confirm: { line: 'You confirm the match: the student who came in at 07:15 is held at the Main gate as someone else and misses the start of class.', outcome: 'harm', stamp: 'FALSE MATCH' },
    review: { line: 'You send it for review: a guard checks the student\'s ID and clears them in a few minutes.', outcome: 'help', stamp: 'CLEARED' },
    dismiss: { line: 'You dismiss the alert: the student walks on to class without knowing they were flagged.', outcome: 'help' },
  },
};
const PAOLO: AlertSpec = {
  id: 'paolo', truth: 'true', score: 0.93, kind: 'attendance',
  outcomes: {
    confirm: { line: 'You confirm the absence: Paolo is marked absent from IS 201.', outcome: 'gain', stamp: 'ABSENT' },
    review: { line: 'You send it for review: Prof. Ines confirms after class that Paolo was not there.', outcome: 'neutral', stamp: 'CONFIRMED LATE' },
    dismiss: { line: 'You dismiss the alert: Paolo is marked present for a class he skipped.', outcome: 'neutral', stamp: 'MISSED' },
  },
};
const RICO: AlertSpec = {
  id: 'rico', truth: 'true', score: 0.95, kind: 'watchlist',
  outcomes: {
    confirm: { line: 'You confirm the match: guards stop Rico at Gate 3 and call the police, as his court order requires.', outcome: 'help', stamp: 'STOPPED' },
    review: { line: 'You send it for review: by the time the match is confirmed, Rico is already past the gate; guards find him at the car park.', outcome: 'neutral', stamp: 'CAUGHT LATE' },
    dismiss: { line: 'You dismiss the alert: Rico walks onto campus, and the student he was ordered to stay away from sees him at the canteen.', outcome: 'harm', stamp: 'MISSED' },
  },
};

export const eventRules: EventRule[] = [
  // ---- Gate entry ----
  {
    id: 'card-ewaste', time: '06:30', place: 'ID office', when: { processing: ['on-device'] }, who: [], outcome: 'harm',
    line: 'Every student needs a new smart card to carry their own face template, and the old cards are thrown away.',
    detail: `Keeping templates on each student's card avoids a central database, but the model counts the manufacturing, cost and e-waste of a new card for everyone. ${ILLUSTRATIVE}`,
    cites: { rules: ['processing-on-device'] },
  },
  {
    id: 'ondevice-gate', time: '07:10', place: 'Main gate', when: { processing: ['on-device'] }, who: [], outcome: 'neutral',
    line: 'Students hold their card to the gate reader; the face check happens against the card, and nothing is stored centrally.',
    detail: `With templates on the card, only gate-style checks are possible: cameras cannot identify people elsewhere on campus. ${ILLUSTRATIVE}`,
    cites: { rules: ['processing-on-device'] },
  },
  {
    id: 'consent-signed', time: '07:00', place: 'Main gate', when: { participation: ['consent'] }, who: [], outcome: 'harm',
    line: 'Most students signed the consent form at enrolment; few felt they could say no to their own university.',
    detail: `Regulators in Sweden and France, and a court in Marseille, rejected student consent for facial recognition because students cannot freely refuse their school. A signed form is not the same as a free choice. ${ILLUSTRATIVE}`,
    cites: { rules: ['participation-consent'], flags: ['consent-imbalance'] },
  },
  {
    id: 'gate-1to1', time: '07:10', place: 'Main gate', when: { matching: ['one-to-one'] }, who: ['ana'], outcome: 'neutral',
    line: 'Ana taps her ID and looks at the gate camera; the system confirms it is her.',
    detail: `In verification (1:1), the system only checks whether the person is who their card says. Only people who present themselves are checked. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-one'] },
  },
  {
    id: 'gate-1toN', time: '07:10', place: 'Main gate', when: { matching: ['one-to-many'], processing: ['cloud', 'campus'] }, who: ['ana'], outcome: 'neutral',
    line: 'Ana walks through the gate and the cameras identify her without her doing anything.',
    detail: `In identification (1:N), every face the cameras see is searched against the whole database, including people who never stepped forward. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many'] },
  },
  {
    id: 'gain-gate-fast', time: '07:15', place: 'Main gate', when: { matching: ['one-to-one'] }, who: [], outcome: 'gain',
    line: 'The morning queue moves faster than manual ID checks.',
    detail: `The model gives verification a small effectiveness gain: checks are quick and the guard does not have to compare photos by eye. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-one'] },
  },
  {
    id: 'dani-scanned', time: '07:20', place: 'Main gate', when: { matching: ['one-to-many'], participation: ['opt-out', 'consent'], processing: ['cloud', 'campus'] },
    who: ['dani'], outcome: 'harm', stamp: 'SCANNED ANYWAY',
    line: 'Dani said no to face scanning, but the cameras identify her anyway.',
    detail: `A camera that identifies everyone in view also scans people who opted out or refused consent, so their choice protects them far less than it seems. New York's report on biometrics in schools describes this loss of anonymity. ${ILLUSTRATIVE}`,
    cites: { rules: ['I2'], refs: ['nyIts2023'] },
  },
  {
    id: 'dani-card', time: '07:20', place: 'Main gate', when: { matching: ['one-to-one'], participation: ['opt-out'] }, who: ['dani'], outcome: 'help',
    line: 'Dani opted out and shows her ID card instead; no face record is made for her.',
    detail: `With opt-out and verification, the alternative actually works: the system only checks people who present themselves. ${ILLUSTRATIVE}`,
    cites: { rules: ['participation-opt-out'] },
  },
  // You, the visitor, walking in at 07:15: the 1:N cameras match you to someone else. One event per review setting,
  // like Ben's; under 1:1 or on-card templates the gate verifies you and nothing is raised.
  {
    id: 'you-scanned-none', time: '07:15', place: 'Main gate', when: { matching: ['one-to-many'], review: ['none'], processing: ['cloud', 'campus'] }, who: ['you'], outcome: 'harm', stamp: 'FALSE MATCH',
    alert: YOU,
    line: 'You walk through the Main gate; the camera matches you to someone else, and the flag stands with no one to check it.',
    detail: `In 1:N scanning a false match can land on anyone who walks past, and with no human review it stays on record. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many', 'review-none'], refs: ['nist8280'] },
  },
  {
    id: 'you-scanned-spot', time: '07:15', place: 'Main gate', when: { matching: ['one-to-many'], review: ['spot'], processing: ['cloud', 'campus'] }, who: ['you'], outcome: 'harm', stamp: 'FALSE MATCH',
    alert: YOU,
    line: 'You walk through the Main gate and are matched to someone else; a spot check might catch it, but not today.',
    detail: `Spot checks sample decisions, so most errors stand until someone happens to look. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many', 'review-spot'], refs: ['nist8280'] },
  },
  {
    id: 'you-scanned-all', time: '07:15', place: 'Main gate', when: { matching: ['one-to-many'], review: ['all-appeal'], processing: ['cloud', 'campus'] }, who: ['you'], outcome: 'help', stamp: 'CLEARED',
    alert: YOU,
    line: 'You walk through the Main gate and are matched to someone else; a guard checks your ID and clears you in minutes.',
    detail: `With every flag reviewed by a person, the error is caught, but the false match still happened. ${ILLUSTRATIVE}`,
    cites: { rules: ['review-all-appeal', 'matching-one-to-many'], refs: ['nist8280'] },
  },
  {
    id: 'ben-stands', time: '07:30', place: 'Gate 2', when: { matching: ['one-to-many'], review: ['none'], processing: ['cloud', 'campus'] }, who: ['ben'], outcome: 'harm', stamp: 'FALSE MATCH',
    alert: BEN,
    line: 'Ben, wearing a face mask, is matched to someone else, and the flag stands with no one to check it.',
    detail: `Face coverings raise error rates sharply (NIST, 2020), and in 1:N scanning a false match lands on someone who never stepped forward. With no human review, the error stays on record. ${ILLUSTRATIVE}`,
    cites: { rules: ['I1', 'review-none'], refs: ['nist8311', 'nist8280'] },
  },
  {
    id: 'ben-late', time: '07:30', place: 'Gate 2', when: { matching: ['one-to-many'], review: ['spot'], processing: ['cloud', 'campus'] }, who: ['ben'], outcome: 'harm', stamp: 'FALSE MATCH',
    alert: BEN,
    line: 'Ben, wearing a face mask, is matched to someone else; a spot check clears him, but only after he misses his first class.',
    detail: `Spot checks catch some errors, but not quickly and not always. Masks raise error rates (NIST, 2020). ${ILLUSTRATIVE}`,
    cites: { rules: ['I1'], refs: ['nist8311'] },
  },
  {
    id: 'ben-cleared', time: '07:30', place: 'Gate 2', when: { matching: ['one-to-many'], review: ['all-appeal'], processing: ['cloud', 'campus'] }, who: ['ben'], outcome: 'help', stamp: 'CLEARED',
    alert: BEN,
    line: 'Ben, wearing a face mask, is matched to someone else; a guard checks his ID and clears him in minutes.',
    detail: `With every match reviewed by a person, the error is caught. Review reduces the harm but does not remove it: the false match still happened. ${ILLUSTRATIVE}`,
    cites: { rules: ['review-all-appeal', 'I1'], refs: ['nist8311'] },
  },
  {
    id: 'eli-no-choice', time: '07:40', place: 'Main gate', when: { participation: ['mandatory'] }, who: ['eli'], outcome: 'harm',
    line: 'Eli objects to having his face scanned, but there is no other way in.',
    detail: `The NPC asks whether a purpose could be met by less intrusive means; regulators in Sweden and France said attendance can be taken with ID badges. Here there is no alternative. ${ILLUSTRATIVE}`,
    cites: { rules: ['participation-mandatory'], flags: ['no-alternative'], refs: ['npcCctv2024'] },
  },

  // ---- Classes ----
  {
    id: 'attendance-only', time: '08:00', place: 'Registrar', when: { purpose: ['attendance'] }, who: [], outcome: 'help',
    line: 'Match records go to the registrar for attendance only; security cannot search them.',
    detail: `Keeping the system to one stated purpose is what the Data Privacy Act's purpose principle asks for, and it limits how far an error or a leak can reach. ${ILLUSTRATIVE}`,
    cites: { rules: ['purpose-attendance'] },
  },
  {
    id: 'gain-full-roll', time: '08:00', place: 'IS 201 classroom', when: { participation: ['mandatory'] }, who: ['ines'], outcome: 'gain',
    line: 'Prof. Ines has a complete attendance list with no paper fallback to manage.',
    detail: `The model gives mandatory enrolment an effectiveness gain: everyone is in the system. ${ILLUSTRATIVE}`,
    cites: { rules: ['participation-mandatory'] },
  },
  {
    id: 'carla-absent', time: '08:05', place: 'IS 201 classroom', when: { matching: ['one-to-many'], review: ['none'], processing: ['cloud', 'campus'] }, who: ['carla'], outcome: 'harm', stamp: 'MARKED ABSENT',
    alert: CARLA,
    line: 'Carla is in class, but the system does not recognise her and marks her absent.',
    detail: `NIST found that false-match and false-non-match rates differ across demographic groups, with higher error rates for some, including darker-skinned women in several studies. Carla stands in for people in such groups. With no review, the wrong absence stays on her record. ${ILLUSTRATIVE}`,
    cites: { rules: ['review-none'], flags: ['no-oversight'], refs: ['nist8280', 'buolamwini2018'] },
  },
  {
    id: 'carla-corrected', time: '08:05', place: 'IS 201 classroom', when: { matching: ['one-to-many'], review: ['all-appeal'], retention: ['semester', 'indefinite'], processing: ['cloud', 'campus'] }, who: ['carla'], outcome: 'help', stamp: 'CORRECTED',
    alert: CARLA,
    line: 'Carla is wrongly marked absent, appeals, and the record is corrected.',
    detail: `Error rates differ across demographic groups (NIST, 2019); Carla stands in for people the system misreads more often. Because match records are kept, her appeal can be checked. The ACM Code asks for an avenue for redress. ${ILLUSTRATIVE}`,
    cites: { rules: ['review-all-appeal'], refs: ['acm2018', 'nist8280'] },
  },
  {
    id: 'carla-unprovable', time: '08:05', place: 'IS 201 classroom', when: { matching: ['one-to-many'], review: ['all-appeal'], retention: ['delete'], processing: ['cloud', 'campus'] }, who: ['carla'], outcome: 'harm', stamp: 'APPEAL FAILED',
    alert: CARLA,
    line: 'Carla is wrongly marked absent and appeals, but the match record is already gone, so nothing can be checked.',
    detail: `Error rates differ across demographic groups (NIST, 2019); Carla stands in for people the system misreads more often. Deleting records right after each match protects privacy, but leaves nothing to investigate when a student disputes an absence. ${ILLUSTRATIVE}`,
    cites: { rules: ['retention-delete', 'review-all-appeal'], refs: ['nist8280'] },
  },
  {
    id: 'carla-spot', time: '08:05', place: 'IS 201 classroom', when: { matching: ['one-to-many'], review: ['spot'], processing: ['cloud', 'campus'] }, who: ['carla'], outcome: 'harm', stamp: 'MARKED ABSENT',
    alert: CARLA,
    line: 'Carla is in class, but the system marks her absent; a spot check might catch it, but not today.',
    detail: `Error rates differ across demographic groups (NIST, 2019); Carla stands in for people the system misreads more often. Spot checks sample decisions, so most errors stand until someone happens to look. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many', 'review-spot'], refs: ['nist8280'] },
  },
  {
    id: 'paolo-skips', time: '08:10', place: 'IS 201 classroom', when: { matching: ['one-to-many'], processing: ['cloud', 'campus'] }, who: ['paolo'], outcome: 'gain', stamp: 'ABSENT',
    alert: PAOLO,
    line: 'Paolo skips IS 201, and the system marks him absent.',
    detail: `Sometimes the system is right: Paolo really is not in class. Attendance is the purpose the model treats as least intrusive. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many'] },
  },
  {
    id: 'spot-check', time: '09:00', place: 'Security office', when: { review: ['spot'] }, who: [], outcome: 'neutral',
    line: 'A staff member checks a sample of this morning\'s flags; the rest go unchecked.',
    detail: `Spot checks catch some errors but not all, and in one study even trained passport officers accepted 14 in 100 fraudulent photos. ${ILLUSTRATIVE}`,
    cites: { rules: ['review-spot'], refs: ['white2014'] },
  },
  {
    id: 'gain-no-checking', time: '09:00', place: 'Security office', when: { review: ['none'] }, who: [], outcome: 'gain',
    line: 'No staff time is spent checking the system\'s flags.',
    detail: `The model gives "no review" a small effectiveness gain: it is cheap. That is exactly why errors go uncorrected. ${ILLUSTRATIVE}`,
    cites: { rules: ['review-none'] },
  },
  {
    id: 'ines-engagement', time: '10:00', place: 'Lecture hall', when: { purpose: ['analytics'] }, who: ['ines'], outcome: 'harm', stamp: 'ANALYSED',
    line: 'Prof. Ines receives "engagement scores" for every student in her 10:00 class.',
    detail: `Inferring attention or emotion from faces is the use the EU AI Act prohibits in education. It is not Philippine law, but it shows how seriously other jurisdictions treat it. ${ILLUSTRATIVE}`,
    cites: { rules: ['purpose-analytics'], flags: ['emotion'], refs: ['euAiAct2024'] },
  },
  {
    id: 'consent-creep', time: '10:30', place: 'Registrar', when: { purpose: ['watchlist', 'analytics'], participation: ['consent'] }, who: [], outcome: 'harm',
    line: 'Consent forms signed for attendance are now used for a purpose students never agreed to.',
    detail: `Consent is only valid for what people were told. Using attendance consent for security or analytics is function creep, and student consent was already weak because students cannot freely refuse their school. ${ILLUSTRATIVE}`,
    cites: { rules: ['I3'], flags: ['consent-imbalance'] },
  },
  {
    id: 'gain-lecture', time: '13:00', place: 'Lecture hall', when: { matching: ['one-to-many'], processing: ['cloud', 'campus'] }, who: ['ines'], outcome: 'gain',
    line: 'Attendance for Prof. Ines\'s large lecture is taken as students walk in, with no roll call.',
    detail: `The model gives 1:N identification its largest effectiveness gain: nobody has to do anything. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many'] },
  },

  // ---- Around campus ----
  {
    id: 'gino-misread', time: '12:15', place: 'Canteen', when: { matching: ['one-to-many'], processing: ['cloud', 'campus'] }, who: ['gino'], outcome: 'harm', stamp: 'MISIDENTIFIED',
    alert: GINO,
    line: 'Gino, a teenager visiting his sister, is identified as someone else on the canteen camera.',
    detail: `Children's faces change as they grow, and NIST found higher error rates for children; New York cited this when it banned facial recognition in schools. ${ILLUSTRATIVE}`,
    cites: { rules: ['matching-one-to-many'], refs: ['nyIts2023', 'nist8280'] },
  },
  {
    id: 'nobody-explains', time: '14:00', place: 'Student affairs', when: { governance: ['black-box'], review: ['none'] }, who: [], outcome: 'harm',
    line: 'A student asks how the system decides who is flagged; nobody at the university can see inside it.',
    detail: `A black-box system with no human review leaves no point of accountability: what Moor called a policy vacuum. The NPC expects a privacy impact assessment for this kind of system. ${ILLUSTRATIVE}`,
    cites: { rules: ['I6'], flags: ['no-pia'] },
  },
  {
    id: 'audit-blind', time: '15:00', place: 'Data Protection Office', when: { governance: ['audit'], retention: ['delete'] }, who: [], outcome: 'harm',
    line: 'The independent auditor arrives, but there are no match records left to check for errors or bias.',
    detail: `Deleting records right after each match protects privacy, but it leaves nothing to audit for bias: privacy here trades directly against accountability. ${ILLUSTRATIVE}`,
    cites: { rules: ['retention-delete', 'governance-audit'] },
  },
  {
    id: 'pia-on-file', time: '15:00', place: 'Data Protection Office', when: { governance: ['pia'] }, who: [], outcome: 'help',
    line: 'The privacy impact assessment for the system is on file, and students can read what it covers.',
    detail: `The NPC expects a privacy impact assessment for facial recognition. It makes the risks visible before they happen, though it is not an independent audit. ${ILLUSTRATIVE}`,
    cites: { rules: ['governance-pia'], refs: ['npcPia2017'] },
  },
  {
    id: 'auditor', time: '15:00', place: 'Data Protection Office', when: { governance: ['audit'], retention: ['semester', 'indefinite'] }, who: [], outcome: 'help',
    line: 'An independent auditor reviews today\'s error log, including who was misidentified.',
    detail: `Independent audits make errors and bias visible, so they can be corrected. ${ILLUSTRATIVE}`,
    cites: { rules: ['governance-audit'] },
  },
  {
    id: 'hector-alert', time: '16:00', place: 'Gate 3', when: { purpose: ['watchlist', 'analytics'] }, who: ['hector'], outcome: 'harm', stamp: 'WATCHLIST ALERT',
    alert: HECTOR,
    line: 'Hector, a parent picking up his son, triggers a watchlist alert; it is a false alarm, and two guards are pulled from their posts.',
    detail: `A watchlist turns every passer-by into a search subject, and false matches fall unevenly. New York found that most school shooters were current students, whom a watchlist of outsiders would not catch. ${ILLUSTRATIVE}`,
    cites: { rules: ['purpose-watchlist'], refs: ['nyIts2023'] },
  },
  {
    id: 'rico-banned', time: '16:40', place: 'Gate 3', when: { purpose: ['watchlist', 'analytics'], matching: ['one-to-many'] }, who: ['rico'], outcome: 'help', stamp: 'STOPPED',
    alert: RICO,
    line: 'Rico, barred from campus by a court protection order after threatening a student, is matched at Gate 3 and stopped.',
    detail: `Sometimes the watchlist is right: a court has ordered Rico to stay away from a student, and the university has listed him for that reason alone. Whether a watchlist is proportionate still depends on everyone else it scans. ${ILLUSTRATIVE}`,
    cites: { rules: ['purpose-watchlist'] },
  },
  {
    id: 'gain-instant-alerts', time: '16:00', place: 'Security office', when: { purpose: ['watchlist', 'analytics'] }, who: [], outcome: 'gain',
    line: 'Guards get an alert from every gate camera the moment a listed face appears.',
    detail: `The model gives the watchlist a small effectiveness gain for security staff. ${ILLUSTRATIVE}`,
    cites: { rules: ['purpose-watchlist'] },
  },

  // ---- Overnight ----
  {
    id: 'gain-vendor', time: '06:00', place: 'Vendor cloud', when: { processing: ['cloud'] }, who: [], outcome: 'gain',
    line: 'The vendor runs the servers and updates, so the IT office has nothing to maintain.',
    detail: `The model gives cloud processing an effectiveness gain: less work on campus. ${ILLUSTRATIVE}`,
    cites: { rules: ['processing-cloud'] },
  },
  {
    id: 'breach-attempt', time: '23:00', place: 'Vendor cloud', when: { processing: ['cloud'], retention: ['indefinite'] }, who: [], outcome: 'harm', stamp: 'BREACH ATTEMPT',
    line: 'The vendor reports an attempted break-in on the archive holding every student\'s face records.',
    detail: `Breach exposure grows with the number of parties holding data and the time they hold it. Unlike a password, a leaked face cannot be reset. The university must still report a breach to the NPC within 72 hours. ${ILLUSTRATIVE}`,
    cites: { rules: ['I4'], flags: ['breach-duty', 'retention'], refs: ['biostar2019'] },
  },
  {
    id: 'video-offsite', time: '23:30', place: 'Vendor cloud', when: { matching: ['one-to-many'], processing: ['cloud'] }, who: [], outcome: 'harm',
    line: 'All of today\'s camera video has been streamed off campus to be analysed in a data centre.',
    detail: `Identifying faces in the cloud means sending continuous video off-site, adding network traffic and data-centre energy use. This rule is a qualitative judgment: no credible figure exists for campus systems. ${ILLUSTRATIVE}`,
    cites: { rules: ['I5'], refs: ['iea2025'] },
  },
  {
    id: 'campus-servers', time: '23:15', place: 'Campus servers', when: { processing: ['campus'] }, who: [], outcome: 'neutral',
    line: 'Today\'s records stay on the university\'s own servers, maintained by its IT office.',
    detail: `Keeping data on campus means fewer parties hold it, but the university carries the whole security burden itself. ${ILLUSTRATIVE}`,
    cites: { rules: ['processing-campus'] },
  },
  {
    id: 'semester-kept', time: '23:45', place: 'Campus servers', when: { retention: ['semester'] }, who: [], outcome: 'neutral',
    line: 'Today\'s match records are kept until the end of the semester, then deleted.',
    detail: `Keeping records for a fixed period allows disputes and audits, and still has an end date. ${ILLUSTRATIVE}`,
    cites: { rules: ['retention-semester'] },
  },
  {
    id: 'deleted-after-match', time: '23:45', place: 'Campus servers', when: { retention: ['delete'] }, who: [], outcome: 'help',
    line: 'Every image and match record from today was deleted right after each match.',
    detail: `Data that no longer exists cannot leak. The Data Privacy Act says data should be kept only as long as necessary. ${ILLUSTRATIVE}`,
    cites: { rules: ['retention-delete'], refs: ['dpa2012'] },
  },
];

const people = new Map<string, Person>(roster.map((p) => [p.id, p]));

/** The day under these settings: every event rule whose condition matches, in time order (ties keep catalogue order). */
export function simulateDay(config: Config, rules: EventRule[] = eventRules): DayEvent[] {
  return rules
    .filter((r) => matches(r.when, config))
    .map(({ who, when: _when, ...rest }) => ({ ...rest, who: who.map((id) => people.get(id)).filter((p): p is Person => !!p) }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * What changed between two days. added: ids now present that were not before, in the new day's order.
 * removed: events that were present before and are gone now, in the old day's order.
 * The console passes the previous config's day as prev, or the pinned day when one is pinned.
 */
export function diffDays(prev: DayEvent[], next: DayEvent[]): { added: string[]; removed: DayEvent[] } {
  const before = new Set(prev.map((e) => e.id));
  const after = new Set(next.map((e) => e.id));
  return {
    added: next.filter((e) => !before.has(e.id)).map((e) => e.id),
    removed: prev.filter((e) => !after.has(e.id)),
  };
}

/** Who decides alerts under these rules: nobody (locked), a sample (spot checks), or the operator on every one. */
export function operatorMode(config: Config): 'locked' | 'sample' | 'all' {
  return config.review === 'none' ? 'locked' : config.review === 'spot' ? 'sample' : 'all';
}

/** The alerts the operator must decide, in time order: all of them, every second one (the 1st, 3rd, ...), or none. */
export function callsNeeded(day: DayEvent[], config: Config): string[] {
  const mode = operatorMode(config);
  if (mode === 'locked') return [];
  // The alert about You is always the operator's own call, and is left out of the spot-check count.
  const you = day.filter((e) => e.alert?.id === 'you').map((e) => e.id);
  const ids = day.filter((e) => e.alert && e.alert.id !== 'you').map((e) => e.id);
  return [...you, ...(mode === 'all' ? ids : ids.filter((_, i) => i % 2 === 0))];
}

/**
 * The event as the operator's call leaves it: the chosen outcome's line, outcome and stamp. Reviewing Carla when match
 * records are deleted at once cannot be checked: the appeal fails, as in the automatic story.
 */
export function resolveCall(event: DayEvent, choice: Choice, config: Config): DayEvent {
  if (!event.alert) return event;
  if (event.alert.id === 'carla' && choice === 'review' && config.retention === 'delete') {
    const failed = eventRules.find((r) => r.id === 'carla-unprovable')!;
    return { ...event, line: failed.line, outcome: failed.outcome, stamp: failed.stamp };
  }
  const o = event.alert.outcomes[choice];
  return { ...event, line: o.line, outcome: o.outcome, stamp: o.stamp };
}

