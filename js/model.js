// THE MODEL. This one file drives the simulator, the "How the Model Works" page and the tests.
//
// Scenario: a FICTIONAL public (state) university in the Philippines considers facial recognition for
// attendance and campus security. No real school is modelled.
//
// ALL NUMBERS ARE HYPOTHETICAL: judgments on a fixed, coarse scale, not measurements or predictions.
//
// Editing guide for the group:
// - Rewrite any `why`, `assumptions`, `limitations`, `weight`, `label`, `detail`, `title`, `body` or `note` freely.
// - Set `owner` to your name once you have reviewed a rule and can defend it on video.
// - Effect sizes must be on the scale below; then run `npm test`. Changing a number changes the preset
//   snapshots in test/model.test.js: update them in the same commit and say why in the rule's `why`.
// - Every key in `evidence` must exist in js/references.js.
// - Use a curly ’ for apostrophes inside '…' strings.

const OWNER = 'unassigned';

/** The effect-size scale, shared by options and interactions. */
export const SCALE = [
  { size: 5, name: 'Minor', meaning: 'The evidence points this way, but the effect is small, indirect or easily offset.' },
  { size: 10, name: 'Moderate', meaning: 'A clear, documented effect on this dimension for many students.' },
  { size: 15, name: 'Strong', meaning: 'A large effect on this dimension for most students, or two decisions together creating a harm neither creates alone.' },
  { size: 20, name: 'Major', meaning: 'The option changes what the system fundamentally is for this dimension (e.g. who is watched, or whether anyone can check it).' },
];

const defaults = {
  consent: 'optin',
  coverage: 'common',
  retention: 'term',
  review: 'semi',
  storage: 'onprem',
};

export const model = {
  baseline: 50,
  defaults,

  // Higher is better for every indicator. 50 = a middle-of-the-road facial recognition setup, not a campus without one:
  // scores compare setups with each other. Whether to have a system at all is argued outside the scores.
  indicators: [
    {
      key: 'EQ',
      name: 'Equity & Social Justice',
      short: 'Equity',
      area: 'Required: Equity',
      measures:
        'Who bears the errors and burdens: gaps in false matches between demographic groups, students who cover their faces (niqab, medical masks), and whether an equal alternative exists.',
      who: 'students at greater risk of identification errors: those who cover their faces (niqab, medical masks), and demographic groups with higher error rates',
    },
    {
      key: 'GV',
      name: 'Technology Governance & Responsible Innovation',
      short: 'Governance',
      area: 'Required: Governance',
      measures:
        'Legality, accountability, human oversight, transparency, and whether a student can contest a decision.',
      who: 'any student who needs to contest a wrong absence or flag, and the National Privacy Commission, which needs someone to hold to account',
    },
    {
      key: 'FO',
      name: 'Financial & Operational Sustainability',
      short: 'Finances',
      area: 'Required: Sustainability',
      measures:
        'What the system costs a publicly funded university to buy and keep running: cameras, servers or cloud fees, maintenance, and the staff who operate and review it.',
      who: 'the university’s budget: public money in a state university, where the State also pays most undergraduates’ tuition under RA 10931',
    },
    {
      key: 'CE',
      name: 'Computing & Environmental Sustainability',
      short: 'Environment',
      area: 'Required: Sustainability',
      measures:
        'Energy and carbon of cameras, computing and storage, and hardware that becomes e-waste.',
      who: 'the environment that absorbs the energy use and e-waste of cameras, servers and data centres',
    },
    {
      key: 'PR',
      name: 'Privacy & Digital Rights',
      short: 'Privacy',
      area: 'Applied topic: privacy, data and digital rights',
      measures:
        'What happens to the biometric data itself: lawful basis, purpose limitation, how long it is kept, and who holds it.',
      who: 'every student and staff member whose face is enrolled',
    },
    {
      key: 'SA',
      name: 'Surveillance & Autonomy',
      short: 'Autonomy',
      area: 'Applied topic: ethical frameworks (rights), surveillance',
      measures:
        'How much of campus life is watched and identified, and the chilling effect on movement, assembly, expression and academic freedom.',
      who: 'students and faculty who meet, organise, speak and teach on campus, including student organisations',
    },
    {
      key: 'CS',
      name: 'Cybersecurity',
      short: 'Security',
      area: 'Applied topic: cybersecurity',
      measures:
        'Exposure of face templates to breach or misuse (confidentiality, integrity, availability). A leaked face cannot be reset like a password.',
      who: 'everyone whose face template is stored, since a leaked face cannot be changed',
    },
    {
      key: 'EF',
      name: 'Effectiveness',
      short: 'Effectiveness',
      area: 'Benefit to the university',
      measures:
        'Value to the university: attendance accuracy and coverage, usefulness for campus security, and speed. The counterweight that makes the trade-offs real.',
      who: 'university administrators, security guards, and faculty who take attendance',
    },
  ],

  // The people affected (the group's own wants and risks; Home shows them). Which decisions reach each one is in
  // each variable's `reaches`, so a person is never listed without the rule and source that involve them.
  stakeholders: [
    { id: 'students', name: 'Students', want: 'Fair attendance records, a safe campus, freedom to move and speak', risk: 'Wrong absences and false flags; a lasting record of where they were and with whom' },
    { id: 'atrisk', name: 'Students at greater risk of identification errors', want: 'Equal treatment', risk: 'More errors: groups with higher error rates, and students whose faces are partly covered, as by a mask or a niqab' },
    { id: 'orgs', name: 'Student organisations', want: 'Freedom to meet and organise', risk: 'A record of who meets whom, wherever cameras cover shared spaces' },
    { id: 'faculty', name: 'Faculty', want: 'Less time on roll calls; academic freedom in class', risk: 'Disputes involving automatically generated attendance records; concerns about classroom surveillance' },
    { id: 'guards', name: 'Security guards and administrators', want: 'Faster, cheaper attendance and security', risk: 'False alarms, over-reliance on the machine, legal exposure' },
    { id: 'it', name: 'IT office and Data Protection Officer', want: 'A system they can secure and defend', risk: 'Accountability for breaches of biometric data that cannot be replaced' },
    { id: 'vendor', name: 'The vendor', want: 'A contract', risk: 'Liability when its systems leak data, as BioStar 2’s did' },
    { id: 'parents', name: 'Parents', want: 'Their children’s data protection', risk: 'Data about their children held by a third party' },
    { id: 'npc', name: 'National Privacy Commission', want: 'Compliance with the Data Privacy Act', risk: 'Breaches it must be told about within 72 hours, even when a vendor holds the data' },
    { id: 'dict', name: 'DICT', want: 'Government use of cloud services', risk: 'Policies that push adoption ahead of safeguards' },
  ],

  variables: [
    // ---------------------------------------------------------------- Consent
    {
      id: 'consent',
      label: 'Consent',
      question: 'Can a student say no to face scanning?',
      // Who this decision reaches: each line is taken from this decision's rules below; evidence: null means the
      // line restates the option itself rather than a source.
      reaches: [
        { who: 'students', line: 'Made mandatory, every student’s face is taken, with “no other way to record attendance or enter”.', evidence: null },
        { who: 'atrisk', line: 'With no alternative, they carry the cost: face coverings raised error rates to 5–50% in NIST tests.', evidence: 'nist8311' },
        { who: 'npc', line: 'Its circular asks whether a purpose could be met “by any other less intrusive means”.', evidence: 'npcCctv2024' },
      ],
      options: [
        {
          id: 'mandatory',
          label: 'Mandatory for every student',
          detail: 'Face enrolment is a condition of enrolment. There is no other way to record attendance or enter.',
          effects: { EQ: -10, GV: -10, FO: 5, CE: -5, PR: -15, SA: -10, EF: 10 },
          rationale: {
            why: 'With no alternative, the students the system misreads carry the cost: error rates differ between demographic groups, and face coverings raised them to 5–50% in NIST tests. NPC Circular 2024-02 asks whether a purpose could be met “by any other less intrusive means”, and Sweden’s data protection authority found that attendance can be. The gain is full coverage with a single system.',
            evidence: ['nist8311', 'nist8280', 'npcCctv2024', 'swedishDpa2019'],
            weight: 'Strong (−15) privacy: every student’s face is taken, with no way to decline. Moderate (−10) equity, governance and autonomy: a documented, unavoidable burden on the groups misread most, and it fails the less-intrusive-means test. Moderate (+10) effectiveness: every student is covered. Minor (+5) financial sustainability: one system, no alternative to run. Minor (−5) computing and environmental sustainability: every face is enrolled and matched.',
            concepts: ['T3 Necessity and proportionality', 'T2 Justice and fairness lens', 'T5 Bias and discrimination'],
            assumptions: 'NIST tested digitally applied masks, not religious face coverings such as the niqab; we assume coverings that hide the nose and mouth behave similarly.',
            limitations: 'Does not model medical or religious exemptions, which a real policy might add.',
            owner: OWNER,
          },
        },
        {
          id: 'optin',
          label: 'Opt-in only, with a non-biometric alternative',
          detail: 'Only students who actively agree are enrolled. Everyone else uses an ID card or sign-in sheet, with no penalty.',
          effects: { EQ: 10, GV: 10, FO: -5, CE: 5, PR: 15, SA: 10, EF: -5 },
          rationale: {
            why: 'The Data Privacy Act requires consent to be “freely given, specific, informed”. Opt-in with an equal alternative is the closest a school can come to that. Students whom the system misreads, such as those who cover their faces, are not forced in: in NIST tests, masks raised error rates to between 5% and 50%. The costs: two attendance systems to run, and partial coverage.',
            evidence: ['dpa2012', 'npcCctv2024', 'nist8311', 'topic3'],
            weight: 'Strong (+15) privacy: only students who agree are enrolled. Moderate (+10) equity, governance and autonomy: no one is forced in, the choice is documented, and students who decline are not identified (see interaction I1 for when they still are). Minor (−5) effectiveness and financial sustainability: partial coverage, and a second attendance system to run. Minor (+5) computing and environmental sustainability: fewer faces to enrol and match.',
            concepts: ['T3 Meaningful consent and power imbalance', 'T3 Proportionality', 'T6 Inclusive design'],
            assumptions: 'The alternative is truly equal: no longer queues, no stigma, no extra paperwork.',
            limitations: 'Does not model how many students opt in, or peer pressure to join.',
            owner: OWNER,
          },
        },
      ],
    },

    // ---------------------------------------------------------------- Coverage
    {
      id: 'coverage',
      label: 'Coverage',
      question: 'Where are the cameras?',
      reaches: [
        { who: 'students', line: 'Campus-wide cameras search them all day; facial recognition in schools “has been shown to erode student anonymity”.', evidence: 'nyIts2023' },
        { who: 'faculty', line: 'Cameras in class reach where “academic freedom shall be enjoyed in all institutions of higher learning”.', evidence: 'constitution1987' },
        { who: 'orgs', line: 'Cameras in shared spaces record who was where, and with whom; New York’s review found this can “impact how students behave”.', evidence: 'nyIts2023' },
      ],
      options: [
        {
          id: 'campus',
          label: 'Campus-wide, including classrooms',
          detail: 'Cameras in every room identify everyone in view against all enrolled faces (one-to-many identification).',
          effects: { EQ: -10, GV: -10, FO: -15, CE: -15, PR: -15, SA: -20, CS: -10, EF: 10 },
          rationale: {
            why: 'Identifying everyone in every room means students are searched all day, including in class, where the Constitution guarantees that “academic freedom shall be enjoyed in all institutions of higher learning”. New York’s review found that facial recognition in schools “has been shown to erode student anonymity and impact how students behave”. State presence on campus is also sensitive in the Philippines: UP contested the 2021 ending of its 1989 accord with the Department of National Defense on military and police entry. One-to-many matching “could be prone to more errors”, and false matches differ by 10 to over 100 times between groups. Many cameras plus continuous video analysis cost money, energy and hardware. It does give the most coverage.',
            evidence: ['constitution1987', 'nyIts2023', 'upDnd2021', 'nist8280', 'iea2025'],
            weight: 'Major (−20) autonomy: being watched in class changes what the classroom is. Strong (−15) privacy: everyone is searched all day. Strong (−15) financial and environmental sustainability: cameras in every room and continuous video analysis. Moderate (−10) equity and governance: one-to-many matching errs more, and unevenly, and is hard to justify as proportionate. Moderate (+10) effectiveness: attendance and security everywhere. Moderate (−10) security: cameras in every room hold far more footage to protect than cameras in shared spaces.',
            concepts: ['T2 Duties and rights lens', 'T3 Proportionality', 'T5 Bias and discrimination', 'T5 Sustainability'],
            assumptions: 'The UP–DND case is about military and police entry, not cameras: it is cited only as Philippine context for why state presence on campus is sensitive, not as proof of harm from cameras.',
            limitations: 'The energy cost is qualitative: no credible figure exists for campus video analytics.',
            owner: OWNER,
          },
        },
        {
          id: 'entrances',
          label: 'Entrances only',
          detail: 'Cameras at campus gates and building doors. Students stop briefly to be checked against their own record.',
          effects: { EQ: 5, GV: 10, FO: 10, CE: 10, PR: 10, SA: 15, EF: -5 },
          rationale: {
            why: 'A check at a door is visible, expected and limited: students know when they are identified, and the rest of campus life is not watched. New York’s review found one-to-one checks “could reduce privacy concerns”. Fewer cameras mean less hardware to buy, power and replace. But entering a building is not attending a class, and a figure New York’s review cites shows 70% of U.S. school shooters from 1980 to 2019 were current students, whom a gate check would let in.',
            evidence: ['nyIts2023', 'npcCctv2024', 'ewaste2024'],
            weight: 'Strong (+15) autonomy: most of campus life stays unobserved. Moderate (+10) privacy and governance: identification is limited, visible and easy to account for. Moderate (+10) financial and environmental sustainability: the fewest cameras and the least computing. Minor (+5) equity: fewer scans, fewer errors. Minor (−5) effectiveness: attendance must still be taken in class.',
            concepts: ['T3 Data minimization', 'T1 Privacy in public', 'T5 Sustainability'],
            assumptions: 'Gates are designed so students stop and know they are being checked.',
            limitations: 'Does not model crowding or queues at peak hours.',
            owner: OWNER,
          },
        },
        {
          id: 'common',
          label: 'Entrances + common areas',
          detail: 'Also corridors, library, canteen and open grounds. Students are identified as they pass, without stopping.',
          effects: { EQ: -5, GV: -5, FO: -5, CE: -5, PR: -5, SA: -10, CS: -5, EF: 5 },
          rationale: {
            why: 'Cameras in shared spaces identify students as they move, meet and eat, without their knowing: a record of who was where, and with whom. New York’s review found that facial recognition in schools “has been shown to erode student anonymity and impact how students behave”. More cameras mean more footage to pay for, power and secure.',
            evidence: ['nyIts2023', 'npcCctv2024'],
            weight: 'Moderate (−10) autonomy: everyday movement and association become recorded. Minor (±5) on every other indicator: more footage and hardware to pay for, power and secure, more scans that can err, and some security gain.',
            concepts: ['T1 Privacy in public', 'T3 Surveillance vs legitimate monitoring'],
            assumptions: 'New York’s finding is about schools generally; we assume it holds in a university’s shared spaces.',
            limitations: 'The size of the chilling effect on a Philippine campus is unknown.',
            owner: OWNER,
          },
        },
      ],
    },

    // ---------------------------------------------------------------- Human review
    {
      id: 'review',
      label: 'Human Review',
      question: 'Does a person check what the system decides?',
      reaches: [
        { who: 'students', line: 'Fully automated, a wrongly marked absence or a false flag stands, though an AI system “can never replace ultimate human responsibility and accountability”.', evidence: 'unesco2021' },
        { who: 'guards', line: 'As reviewers, they tend to follow automated advice even when it is wrong.', evidence: 'skitka1999' },
        { who: 'parents', line: 'In Vivares, the petitioners were the students’ parents: the remedy exists, but they lost.', evidence: 'vivares2014' },
      ],
      options: [
        {
          id: 'manual',
          label: 'Manual: a person confirms every match',
          detail: 'No absence or security flag counts until a trained staff member confirms it.',
          effects: { EQ: 10, GV: 10, FO: -10, PR: -5, SA: 5, EF: 5 },
          rationale: {
            why: 'UNESCO’s principle of human oversight and the ACM Code’s “avenue for redress” both call for people who can question and override the system, and NIST notes that “what matters then is the human response”, while warning that human reviewers’ skill varies widely. It protects most the students the system misreads, and a person catches many false matches before they count, so the records are more accurate, even though confirming every match is slower. Costs: more staff see students’ faces and match results, and reviewing takes time and salary. Reviewers make mistakes too: passport officers accepted 14% of fraudulent photos in one study.',
            evidence: ['unesco2021', 'acm2018', 'nist8280', 'white2014'],
            weight: 'Moderate (+10) governance and equity: human review creates opportunities to identify and correct errors, although not every error will necessarily be detected. Minor (+5) effectiveness: more accurate records, but every match waits for a person, so it is slower than semi-automated review, and reviewers still miss some errors. Moderate (−10) financial sustainability: staff time and salary. Minor (−5) privacy: more people see students’ faces and match results. Minor (+5) autonomy: decisions rest with people.',
            concepts: ['T5 Human oversight and determination', 'T5 Responsibility and accountability', 'T2 Justice and fairness lens'],
            assumptions: 'Reviewers are trained and have enough time.',
            limitations: 'Does not model reviewer fatigue or automation bias.',
            owner: OWNER,
          },
        },
        {
          id: 'semi',
          label: 'Semi-automated: a person reviews flags and appeals',
          detail: 'Routine matches count automatically; security flags and student appeals go to a person.',
          effects: { EQ: 5, GV: 5, FO: -5, EF: 10 },
          rationale: {
            why: 'A person checks the decisions with the most at stake and any decision a student contests, which gives an avenue for redress without reviewing everything. Routine matches stay fast, but people tend to follow automated advice even when it is wrong, so an error no one flags rarely gets a second look.',
            evidence: ['unesco2021', 'acm2018', 'topic5', 'skitka1999'],
            weight: 'Minor (+5) governance and equity: partial oversight. Moderate (+10) effectiveness: routine matches are fast, and contested ones are checked. Minor (−5) financial sustainability: some staff time.',
            concepts: ['T5 Human oversight and determination', 'T5 Overreliance'],
            assumptions: 'Students know how to appeal, and appeals are decided quickly.',
            limitations: 'Errors no one appeals stand; students least able to appeal bear them.',
            owner: OWNER,
          },
        },
        {
          id: 'auto',
          label: 'Fully automated',
          detail: 'Absences and security flags are recorded without anyone checking.',
          effects: { EQ: -15, GV: -15, PR: 5, SA: -10, EF: -10 },
          rationale: {
            why: 'No one can examine, question or override the system, against UNESCO’s principle of human oversight and the ACM Code’s call for redress. A wrongly marked absence or a false flag stands, and errors fall unevenly between groups. A student could still go to court: the Supreme Court held in Vivares v. St. Theresa’s College that the writ of habeas data reaches “a private individual or entity engaged in the gathering, collecting or storing of data”. But a court case is no substitute for a person checking. It needs no reviewers, so fewer people see students’ faces and match results. It is also the fastest option, but uncorrected errors, including the many no one notices to appeal, make its records less reliable.',
            evidence: ['unesco2021', 'acm2018', 'topic5', 'vivares2014', 'nist8280'],
            weight: 'Strong (−15) governance and equity: no one checks the machine, and uncorrected errors land on the groups misread most. Moderate (−10) autonomy: students are judged by a machine they cannot question. Moderate (−10) effectiveness: it is the fastest, but no error is ever caught unless someone notices it, so the records are the least reliable. Minor (+5) privacy: fewer people see students’ faces and match results.',
            concepts: ['T5 Human oversight and determination (the rubber-stamp problem)', 'T5 Bias and discrimination', 'T2 Duties and rights lens'],
            assumptions: 'Automated decisions have consequences (attendance grades, security responses).',
            limitations: 'In Vivares the petitioners (the students’ parents) lost; it shows the remedy exists, not that it succeeds.',
            owner: OWNER,
          },
        },
      ],
    },

    // ---------------------------------------------------------------- Storage
    {
      id: 'storage',
      label: 'Data Storage',
      question: 'Where are face templates stored and matched?',
      reaches: [
        { who: 'vendor', line: 'In the cloud, it holds every student’s face; the BioStar 2 leak exposed face-recognition data.', evidence: 'biostar2019' },
        { who: 'it', line: 'In-house, the university needs staff to patch and monitor the servers; outsourced, the duty to report a breach still “remains with the personal information controller”.', evidence: 'npcBreach2016' },
        { who: 'npc', line: 'It must be notified of a breach “within seventy-two (72) hours”, even when a vendor holds the data.', evidence: 'npcBreach2016' },
        { who: 'dict', line: 'Its Cloud First policy covers “state universities and colleges”.', evidence: 'dictCloud2020' },
      ],
      options: [
        {
          id: 'cloud',
          label: 'Cloud-based (third-party vendor)',
          detail: 'A commercial vendor stores templates and runs matching in its data centre.',
          effects: { GV: -5, FO: 10, PR: -5, CS: -10, EF: 5 },
          rationale: {
            why: 'Government policy pushes this way: the DICT’s Cloud First policy, as amended in 2020, covers “state universities and colleges”. Cloud services scale, run on shared hardware and are maintained by the vendor, so the university buys no servers. But a third party holding every student’s face widens who can lose it (the BioStar 2 leak exposed the fingerprints of over a million people along with face-recognition data), and the university remains accountable: a breach must still be reported to the NPC.',
            evidence: ['dictCloud2020', 'biostar2019', 'npcBreach2016', 'dpa2012'],
            weight: 'Moderate (−10) security: a third party holding every face widens who can lose it. Moderate (+10) financial sustainability: no servers to buy or replace. Minor (−5) privacy and governance: less direct control over a third party. Minor (+5) effectiveness: scales easily.',
            concepts: ['T4 CIA triad', 'T4 Incident response', 'T3 Data privacy vs data protection'],
            assumptions: 'A typical commercial vendor, not one with independently audited security.',
            limitations: 'We could not open the DICT circular itself, so the model makes no claim about where sensitive data must physically be stored. Cloud infrastructure is not automatically more sustainable either: its impact depends on data-centre efficiency, electricity sources, network traffic and workload. With no figure comparing the two, the model gives storage no environmental effect.',
            owner: OWNER,
          },
        },
        {
          id: 'onprem',
          label: 'On-premise (campus servers)',
          detail: 'The university runs its own servers and encrypts stored templates.',
          effects: { GV: 5, FO: -10, PR: 5, CS: 5 },
          rationale: {
            why: 'NPC Circular 2024-02 requires footage to be encrypted (“shall be encrypted”) wherever it is kept, so encryption does not separate the two options; control does. Keeping data in-house means the university can see and answer for its own system. But it must buy, power, cool and replace its own servers. Those servers end as e-waste, of which only 22.3% was formally recycled worldwide in 2022, but a cloud vendor’s servers do too, so the model scores no environmental difference between the two.',
            evidence: ['npcCctv2024', 'dpa2012', 'ewaste2024', 'topic4'],
            weight: 'Moderate (−10) financial sustainability: the university buys, powers, cools and replaces its own servers. Minor (+5) privacy, security and governance: the data stays under the university’s control.',
            concepts: ['T4 Duty of care', 'T4 Security by design', 'T6 Maintenance and sustainability'],
            assumptions: 'The university has staff to patch and monitor the servers. Without them, in-house can be less secure than a good vendor.',
            limitations: 'Environmental impact depends on server efficiency, electricity sources, hardware lifespan and workload. On-premises storage is not necessarily less sustainable than cloud storage.',
            owner: OWNER,
          },
        },
      ],
    },

    // ---------------------------------------------------------------- Retention
    {
      id: 'retention',
      label: 'Data Retention',
      question: 'How long are face data and match records kept?',
      reaches: [
        { who: 'students', line: 'Kept forever, where they went becomes “a devastating dossier”, in the Supreme Court’s words.', evidence: 'ople1998' },
        { who: 'npc', line: 'Its circular says retention “shall not be determined based solely on the storage capacity”.', evidence: 'npcCctv2024' },
      ],
      options: [
        {
          id: 'term',
          label: '1 term',
          detail: 'Temporary facial images and matching logs are deleted at the end of the term after appeals close. Enrolled biometric templates remain while the student participates in the system.',
          effects: { GV: 10, FO: 5, CE: 10, PR: 10, SA: 10, CS: 5, EF: -5 },
          rationale: {
            why: 'The Data Privacy Act says personal data is kept only as long as necessary for its purpose. One term leaves time to settle disputes and audit errors, with a defined end, as the ACM Code asks (“retention and disposal periods… clearly defined”). No lasting record of where students went builds up. Data that no longer exists cannot leak, and costs nothing to store.',
            evidence: ['dpa2012', 'acm2018', 'npcCctv2024'],
            weight: 'Moderate (+10) privacy, autonomy and governance: a defined end date, and no lasting record of where students went. Moderate (+10) computing and environmental sustainability: little data to store. Minor (+5) security and financial sustainability: less data to protect and pay for. Minor (−5) effectiveness: less history for analysis.',
            concepts: ['T3 Monitoring checklist: Retention', 'T3 Data minimization', 'T4 CIA triad (confidentiality)'],
            assumptions: 'Deletion is actually carried out and checked.',
            limitations: 'Applies to images and match logs; the enrolled template is kept while the student is enrolled.',
            owner: OWNER,
          },
        },
        {
          id: 'year',
          label: '1 academic year',
          detail: 'Kept for the full academic year, then deleted.',
          effects: { EQ: 5, GV: 5, CS: -5, EF: 5 },
          rationale: {
            why: 'The data is exposed for longer than with one term. But some disputes outlast a term, such as a grade or academic-standing decision contested after the term ends, or an error pattern that only shows across terms. A full year keeps the records those appeals and audits need, and allows year-level analysis of attendance.',
            evidence: ['dpa2012', 'npcCctv2024'],
            weight: 'Minor (+5) equity and governance: records stay available for appeals and error audits that run across terms. Minor (+5) effectiveness: year-level analysis. Minor (−5) security: the data is exposed for longer.',
            concepts: ['T3 Monitoring checklist: Retention', 'T3 Proportionality'],
            assumptions: 'Records are deleted on schedule at year end.',
            limitations: 'Whether a year is “necessary” depends on the university’s rules on academic standing.',
            owner: OWNER,
          },
        },
        {
          id: 'perpetual',
          label: 'Perpetual',
          detail: 'Kept with no end date.',
          effects: { EQ: -10, GV: -15, FO: -10, CE: -15, PR: -20, SA: -15, CS: -10 },
          rationale: {
            why: 'NPC Circular 2024-02 says retention “shall not be determined based solely on the storage capacity”. A permanent record of where every student was is what the Supreme Court in Ople v. Torres feared: “a devastating dossier against unsuspecting citizens”, and, quoting Harry Kalven Jr., people “burdened by an unerasable record” of their past. We judge that such a record also weighs on how freely students act. Records from online activity-monitoring software in U.S. schools have already been used against students (Laird et al., 2023). The longer data exists, the longer it can be stolen, and a face cannot be changed after a breach. Storage, and its cost, grows forever.',
            evidence: ['dpa2012', 'npcCctv2024', 'ople1998', 'biostar2019', 'cdt2023'],
            weight: 'Major (−20) privacy: no end date has no legal footing for this purpose. Strong (−15) autonomy, governance, and computing and environmental sustainability: a record that never fades, no defined disposal, and storage that grows forever. Moderate (−10) equity, security and financial sustainability: old errors stay on file, the data can be stolen for as long as it exists, and storage costs keep rising.',
            concepts: ['T3 Monitoring checklist: Retention, Secondary use', 'T3 Profiling', 'T4 CIA triad'],
            assumptions: 'Ople concerned a national ID order, not a school; it is used for the Court’s reasoning about dossiers, by analogy.',
            limitations: 'The storage energy cost is a qualitative judgment, not a measured value.',
            owner: OWNER,
          },
        },
      ],
    },
  ],

  // At most one branch per interaction fires (the first that matches). Every pair is distinct.
  interactions: [
    {
      id: 'I1',
      title: 'Consent means little when cameras scan everyone',
      pair: ['consent', 'coverage'],
      branches: [
        {
          when: { consent: ['optin'], coverage: ['campus'] },
          effects: { PR: -10, SA: -5 },
          label: 'Opt-in with campus-wide cameras',
        },
      ],
      rationale: {
        why: 'Opt-in participation does not necessarily prevent students from being captured by cameras. When campus-wide coverage is implemented, even students who decline enrolment may still have their facial images collected: to skip them, a camera that identifies everyone in a room must first scan their faces too, and there is no route through campus around the cameras.',
        evidence: ['npcCctv2024', 'swedishDpa2019', 'nyIts2023'],
        weight: 'Moderate (−10) privacy and minor (−5) autonomy: the opt-in option’s benefit is largely cancelled, not reversed.',
        concepts: ['T3 Meaningful consent', 'T3 Proportionality'],
        assumptions: 'The system cannot reliably avoid scanning non-enrolled students.',
        limitations: 'A system that discards non-enrolled faces at once would reduce, not remove, this effect.',
        owner: OWNER,
      },
    },
    {
      id: 'I2',
      title: 'Errors at campus scale, with no one to check them',
      pair: ['coverage', 'review'],
      branches: [
        {
          when: { coverage: ['campus'], review: ['auto'] },
          effects: { EQ: -10, GV: -10 },
          label: 'Campus-wide cameras, fully automated',
        },
      ],
      rationale: {
        why: 'Campus-wide surveillance combined with fully automated decisions increases the potential consequences of identification errors across the university. Without routine human verification, affected students may have fewer opportunities to challenge incorrect results, and false matches differ by 10 to over 100 times between demographic groups. In gender classification, a related task, commercial face analysis has shown error rates of 34.7% for darker-skinned women against 0.8% for lighter-skinned men.',
        evidence: ['nist8280', 'buolamwini2018', 'unesco2021', 'acm2018'],
        weight: 'Moderate (−10) equity and governance: more errors, spread unevenly, and fewer chances to challenge them.',
        concepts: ['T5 Human oversight and determination', 'T5 Bias and discrimination', 'T2 Justice and fairness lens'],
        assumptions: 'Automated decisions have consequences (attendance grades, security responses).',
        limitations: 'The number of errors is not modelled, only that more identifications mean more of them.',
        owner: OWNER,
      },
    },
    {
      id: 'I3',
      title: 'A vendor keeps faces forever',
      pair: ['retention', 'storage'],
      branches: [
        {
          when: { retention: ['perpetual'], storage: ['cloud'] },
          effects: { PR: -10, CE: -5 },
          label: 'Perpetual retention in the cloud',
        },
      ],
      rationale: {
        why: 'Perpetually retaining biometric information in cloud-based storage creates prolonged data exposure and requires continued storage resources. We judge that privacy exposure grows with both the number of parties holding data and the time they hold it, and leaked face data discloses “physical characteristics that cannot be replaced” (NY ITS). The added breach risk itself is already counted in the security scores of perpetual retention and cloud storage, so it is not added again here.',
        evidence: ['biostar2019', 'nyIts2023', 'dpa2012', 'iea2025'],
        weight: 'Moderate (−10) privacy: exposure grows with both how long data is kept and who holds it. Minor (−5) computing and environmental sustainability: data-centre storage that only grows.',
        concepts: ['T4 CIA triad', 'T4 Duty of care', 'T6 Maintenance and sustainability'],
        assumptions: 'The size is a judgment; the direction (risks compound) is well supported.',
        limitations: 'No breach probability is modelled.',
        owner: OWNER,
      },
    },
    {
      id: 'I4',
      title: 'A permanent archive that people must manage',
      pair: ['retention', 'review'],
      branches: [
        {
          when: { retention: ['perpetual'], review: ['manual'] },
          effects: { FO: -10, PR: -5 },
          label: 'Perpetual retention with manual review',
        },
      ],
      rationale: {
        why: 'Perpetual retention combined with manual review increases the administrative burden of managing and reviewing historical records. It also extends the period during which staff may access the footage, which NPC Circular 2024-02 says “shall be restricted to authorized personnel only”.',
        evidence: ['dpa2012', 'npcCctv2024'],
        weight: 'Moderate (−10) financial sustainability: staff time to manage and review a growing archive. Minor (−5) privacy: more people can reach sensitive records for longer.',
        concepts: ['T3 Monitoring checklist: Retention', 'T5 Human oversight and determination', 'T6 Maintenance and sustainability'],
        assumptions: 'Reviewers keep access to historical records.',
        limitations: 'Staff numbers and access controls are not modelled.',
        owner: OWNER,
      },
    },
    {
      id: 'I5',
      title: 'Forced in, and judged by a machine',
      pair: ['consent', 'review'],
      branches: [
        {
          when: { consent: ['mandatory'], review: ['auto'] },
          effects: { EQ: -10, GV: -10 },
          label: 'Mandatory enrolment, fully automated',
        },
      ],
      rationale: {
        why: 'Mandatory participation combined with fully automated decisions leaves students with limited opportunities for human intervention when the system incorrectly identifies them: they cannot opt out of the system, and no person checks what it decides. The NIST AI Risk Management Framework, the ACM Code and UNESCO all ask that someone be answerable for such decisions.',
        evidence: ['unesco2021', 'acm2018', 'nist8280', 'npcCctv2024', 'nistAiRmf2023'],
        weight: 'Moderate (−10) equity and governance: students can neither decline the system nor ask a person to check it.',
        concepts: ['T5 Human oversight and determination', 'T3 Meaningful consent and power imbalance', 'T5 Bias and discrimination'],
        assumptions: 'Automated decisions have consequences (attendance grades, security responses).',
        limitations: 'Court remedies (habeas data) still exist outside the system.',
        owner: OWNER,
      },
    },
  ],

  // Non-numeric warnings shown beside the scores.
  flags: [
    {
      id: 'consent-imbalance',
      when: { consent: ['optin'] },
      title: 'Consent between a school and its students is weak',
      body: 'NPC Circular 2024-02 tells institutions using CCTV to “determine the more appropriate lawful basis other than the consent of the data subject”. The Data Privacy Act, Section 3(b), defines consent as a “freely given, specific, informed indication of will”. For comparison, Sweden’s data protection authority found that in attendance monitoring “the students are in a position of dependence which results in a substantial imbalance”, so their consent could not be a legal basis.',
      evidence: ['dpa2012', 'swedishDpa2019'],
    },
    {
      id: 'no-alternative',
      when: { consent: ['mandatory'] },
      title: 'No non-biometric alternative',
      body: 'NPC Circular 2024-02, Section 3(C) (Proportionality and Data Minimization), requires a regular check of whether the purpose could be fulfilled “by any other less intrusive means”. For comparison, Sweden’s data protection authority fined a municipality whose school used facial recognition for attendance, finding that attendance “can be carried out in other ways which involve less infringement of the students’ integrity”. The school’s previous manual method took about ten minutes per lesson.',
      evidence: ['npcCctv2024', 'swedishDpa2019'],
    },
    {
      id: 'retention',
      when: { retention: ['perpetual'] },
      title: 'Retention beyond the purpose',
      body: 'The Data Privacy Act, Section 11(e), says personal data is “retained only for as long as necessary for the fulfillment of the purposes for which the data was obtained”. NPC Circular 2024-02, Section 5(B)(4)(a), adds that retention periods “shall not be determined based solely on the storage capacity” of CCTV systems.',
      evidence: ['dpa2012', 'npcCctv2024'],
    },
    {
      id: 'no-oversight',
      when: { review: ['auto'] },
      title: 'No human oversight',
      body: 'Fully automated decisions take the human out of the loop. UNESCO’s Recommendation on the Ethics of AI says an AI system “can never replace ultimate human responsibility and accountability” (paragraph 36), and that people should be able to take a decision to a staff member “able to review and correct the decision” (paragraph 38). The ACM Code, principle 1.4 (Be fair and take action not to discriminate), says “even careful decision processes” must “provide some avenue for redress of grievances”. Here a wrong decision stands until a student challenges it.',
      evidence: ['unesco2021', 'acm2018'],
    },
    {
      id: 'breach-duty',
      when: { storage: ['cloud'] },
      title: 'The university still answers for a vendor’s breach',
      body: 'Using a vendor does not move responsibility. NPC Circular 16-03, Section 15, says the duty to notify “remains with the personal information controller even if the processing of information is outsourced”, and Section 17 requires the National Privacy Commission to be notified “within seventy-two (72) hours” of a breach. Section 11 lists biometric data among the information whose breach can require notification. The Data Privacy Act, Section 21, keeps the university responsible for data “transferred to a third party for processing”.',
      evidence: ['npcBreach2016', 'dpa2012'],
    },
  ],

  presets: [
    {
      id: 'balanced',
      label: 'Balanced',
      inspiredBy: 'Our own hypothetical design',
      config: { ...defaults },
      note: 'A middle path on every decision. It shows that “moderate” settings still trade some rights for some effectiveness.',
    },
    {
      id: 'ph-proposal',
      label: 'Hypothetical PH state-university proposal',
      inspiredBy: 'Our own hypothetical: what a vendor might pitch to a Philippine state university',
      config: {
        consent: 'mandatory',
        coverage: 'common',
        retention: 'year',
        review: 'semi',
        storage: 'cloud',
      },
      evidence: ['dictCloud2020', 'npcCctv2024', 'npcPia2017'],
      note: 'Not a real proposal. Enrolment is required, data goes to a cloud vendor (in line with the government’s Cloud First policy), and a privacy impact assessment is done because the NPC expects one.',
    },
    {
      id: 'lockport',
      label: 'Lockport-style',
      inspiredBy: 'Lockport City School District, New York (2019–2020): a foreign comparison',
      config: {
        consent: 'mandatory',
        coverage: 'common',
        retention: 'term',
        review: 'auto',
        storage: 'onprem',
      },
      evidence: ['nyclu2020', 'nysed2023'],
      note: 'A district ran cameras that scanned faces against a “hot list” and kept data for at least 60 days; New York later banned facial recognition in schools. How we mapped it onto our options, including review and storage, is our assumption.',
    },
    {
      id: 'privacy-first',
      label: 'Privacy-first',
      inspiredBy: 'Our own hypothetical: the most protective options',
      config: {
        consent: 'optin',
        coverage: 'entrances',
        retention: 'term',
        review: 'manual',
        storage: 'onprem',
      },
      note: 'Every option chosen to protect students. Watch what it costs in effectiveness and sustainability.',
    },
    {
      id: 'security-max',
      label: 'Security-max',
      inspiredBy: 'Our own hypothetical: maximum coverage',
      config: {
        consent: 'mandatory',
        coverage: 'campus',
        retention: 'perpetual',
        review: 'auto',
        storage: 'cloud',
      },
      note: 'Every option chosen for coverage and convenience. Several indicators fall below the bottom of the scale.',
    },
  ],
};
