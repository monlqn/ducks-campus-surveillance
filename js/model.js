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

/** The effect-size scale. Interactions may also use 15. */
export const SCALE = [
  { size: 5, name: 'Minor', meaning: 'The evidence points this way, but the effect is small, indirect or easily offset.' },
  { size: 10, name: 'Moderate', meaning: 'A clear, documented effect on this dimension for many students.' },
  { size: 15, name: 'Strong (interactions only)', meaning: 'Two decisions together create a harm neither creates alone.' },
  { size: 20, name: 'Major', meaning: 'The option changes what the system fundamentally is for this dimension (e.g. who is watched, or whether anyone can check it).' },
];

const defaults = {
  consent: 'optout',
  coverage: 'common',
  retention: 'term',
  review: 'semi',
  storage: 'onprem',
  purpose: 'secatt',
  governance: 'pia',
};

export const model = {
  baseline: 50,
  defaults,

  // Higher is better for every indicator. 50 = the neutral reference point (no system, or a perfectly neutral one).
  indicators: [
    {
      key: 'EQ',
      name: 'Equity & Social Justice',
      short: 'Equity',
      area: 'Required: Equity',
      measures:
        'Who bears the errors and burdens: gaps in false matches between demographic groups, students who cover their faces (niqab, medical masks), students with disabilities or facial differences, and whether an equal alternative exists.',
      who: 'students the system misreads most: those who cover their faces (niqab, medical masks), students with disabilities or facial differences, and demographic groups with higher error rates',
    },
    {
      key: 'GV',
      name: 'Technology Governance & Responsible Innovation',
      short: 'Governance',
      area: 'Required: Governance',
      measures:
        'Legality, accountability, human oversight, transparency, and whether a student can contest a decision; whether the system was assessed before launch.',
      who: 'any student who needs to contest a wrong absence or flag, and the National Privacy Commission, which needs someone to hold to account',
    },
    {
      key: 'SU',
      name: 'Computing & Sustainability',
      short: 'Sustainability',
      area: 'Required: Sustainability',
      measures:
        'Energy and carbon of cameras, computing and storage; hardware that becomes e-waste; and the long-term running cost to a publicly funded university.',
      who: 'the university’s budget (public money in a state university, which also funds free tuition under RA 10931) and the environment that absorbs the energy and e-waste',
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

  variables: [
    // ---------------------------------------------------------------- Consent
    {
      id: 'consent',
      label: 'Consent',
      question: 'Can a student say no to face scanning?',
      options: [
        {
          id: 'optin',
          label: 'Opt-in only, with a non-biometric alternative',
          detail: 'Only students who actively agree are enrolled. Everyone else uses an ID card or sign-in sheet, with no penalty.',
          effects: { EQ: 10, PR: 10, GV: 5, SU: -5, EF: -10 },
          rationale: {
            why: 'The Data Privacy Act requires consent to be “freely given, specific, informed”. Opt-in with an equal alternative is the closest a school can come to that. Students whom the system misreads, such as those who cover their faces, are not forced in: in NIST tests, masks raised error rates to between 5% and 50%. The costs: two attendance systems to run, and partial coverage.',
            evidence: ['dpa2012', 'cnil2019', 'npcCctv2024', 'nist8311'],
            weight: 'Moderate (+10) for equity and privacy: the alternative removes the forced burden, but the power imbalance between school and student remains (see the consent flag). Moderate (−10) for effectiveness: the university cannot rely on the system for every student. Minor (+5) governance for a documented choice; minor (−5) sustainability for running two systems.',
            concepts: ['T3 Meaningful consent and power imbalance', 'T3 Proportionality', 'T6 Inclusive design'],
            assumptions: 'The alternative is truly equal: no longer queues, no stigma, no extra paperwork.',
            limitations: 'Does not model how many students opt in, or peer pressure to join.',
            owner: OWNER,
          },
        },
        {
          id: 'optout',
          label: 'Opt-out',
          detail: 'Every student is enrolled unless they request removal. Opting out prevents enrolled identification but may not prevent incidental scanning by campus cameras.',
          effects: { EQ: 5, PR: 5, SU: -5, EF: -5 },
          rationale: {
            why: 'An exit exists, so students who are misread or who object can leave. But staying silent is not consent that is “freely given, specific, informed”, and regulators in Sweden and France rejected student consent because of the “clear imbalance” between a school and its students. So the gains are small.',
            evidence: ['dpa2012', 'swedishDpa2019', 'cnil2019'],
            weight: 'Minor (+5) for equity and privacy: the exit is real but defaults tend to stick. Minor (−5) effectiveness and sustainability: some gaps, and an alternative still has to be run.',
            concepts: ['T3 Meaningful consent and power imbalance', 'T6 Inclusive design (avoid dark patterns)'],
            assumptions: 'The removal process is simple and carries no penalty.',
            limitations: 'The share of students who actually opt out is unknown and not modelled.',
            owner: OWNER,
          },
        },
        {
          id: 'mandatory',
          label: 'Mandatory for every student',
          detail: 'Face enrolment is a condition of enrolment. There is no other way to record attendance or enter.',
          effects: { EQ: -10, PR: -10, GV: -5, EF: 10 },
          rationale: {
            why: 'With no alternative, the students the system misreads carry the cost: error rates differ between demographic groups, and face coverings raised them to 5–50% in NIST tests. NPC Circular 2024-02 asks whether a purpose could be met “by any other less intrusive means”, and regulators in Sweden and France found that attendance can be. The gain is full coverage.',
            evidence: ['nist8311', 'nist8280', 'npcCctv2024', 'swedishDpa2019'],
            weight: 'Moderate (−10) for equity and privacy: a documented, unavoidable burden on identifiable groups. Moderate (+10) effectiveness: every student is covered. Minor (−5) governance: it fails the less-intrusive-means test.',
            concepts: ['T3 Necessity and proportionality', 'T2 Justice and fairness lens', 'T5 Bias and discrimination'],
            assumptions: 'NIST tested digitally applied masks, not religious face coverings such as the niqab; we assume coverings that hide the nose and mouth behave similarly.',
            limitations: 'Does not model medical or religious exemptions, which a real policy might add.',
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
      options: [
        {
          id: 'entrances',
          label: 'Entrances only',
          detail: 'Cameras at campus gates and building doors. Students stop briefly to be checked against their own record.',
          effects: { SA: 10, PR: 5, SU: 5, EF: -10 },
          rationale: {
            why: 'A check at a door is visible, expected and limited: students know when they are identified, and the rest of campus life is not watched. New York’s review found one-to-one checks “could reduce privacy concerns”. Fewer cameras mean less hardware. But entering a building is not attending a class, and New York found 70% of school shooters were current students, whom a gate check would let in.',
            evidence: ['nyIts2023', 'npcCctv2024', 'ewaste2024'],
            weight: 'Moderate (+10) autonomy: most of campus life stays unobserved. Moderate (−10) effectiveness: attendance must still be taken in class. Minor (+5) privacy and sustainability.',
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
          effects: { SA: -10, PR: -5, CS: -5, SU: -5, EF: 5 },
          rationale: {
            why: 'Cameras in shared spaces identify students as they move, meet and eat, without their knowing: a record of who was where, and with whom. Surveillance changes behaviour: after the 2013 surveillance revelations, views of sensitive Wikipedia articles fell by about 20–30%. More cameras mean more footage to secure.',
            evidence: ['penney2016', 'nyIts2023', 'npcCctv2024'],
            weight: 'Moderate (−10) autonomy: everyday movement and association become recorded. Minor for the rest: more footage and hardware, some security gain.',
            concepts: ['T1 Privacy in public', 'T3 Surveillance vs legitimate monitoring'],
            assumptions: 'The chilling effect found online carries over to physical spaces: people avoid what they believe is watched.',
            limitations: 'The size of the chilling effect on a Philippine campus is unknown.',
            owner: OWNER,
          },
        },
        {
          id: 'campus',
          label: 'Campus-wide, including classrooms',
          detail: 'Cameras in every room identify everyone in view against all enrolled faces (one-to-many identification).',
          effects: { SA: -20, PR: -10, EQ: -5, CS: -5, SU: -10, EF: 20 },
          rationale: {
            why: 'Identifying everyone in every room means students are searched all day, including in class, where the Constitution guarantees that “academic freedom shall be enjoyed in all institutions of higher learning”. Philippine students have reason to worry about monitoring on campus: in 2021 the Department of National Defense ended its 1989 accord with UP on military and police entry to campuses. One-to-many matching is more error-prone, and false matches differ by 10 to over 100 times between groups. Many cameras plus continuous video analysis cost energy and hardware. It does give the most coverage.',
            evidence: ['constitution1987', 'upDnd2021', 'penney2016', 'nyIts2023', 'nist8280', 'iea2025'],
            weight: 'Major (−20) autonomy: being watched in class changes what the classroom is. Major (+20) effectiveness: attendance and security everywhere. Moderate (−10) privacy and sustainability; minor equity and security.',
            concepts: ['T2 Duties and rights lens', 'T3 Proportionality', 'T5 Bias and discrimination', 'T5 Sustainability'],
            assumptions: 'The UP–DND case is cited as UP’s own account of a dispute, to show why campus monitoring is sensitive in the Philippines, not as proof of harm from cameras.',
            limitations: 'The energy cost is qualitative: no credible figure exists for campus video analytics.',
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
      options: [
        {
          id: 'term',
          label: '1 term',
          detail: 'Temporary facial images and matching logs are deleted at the end of the term after appeals close. Enrolled biometric templates remain while the student participates in the system.',
          effects: { PR: 5, CS: 5, GV: 5, EF: -5 },
          rationale: {
            why: 'The Data Privacy Act says personal data is kept only as long as necessary for its purpose. One term leaves time to settle disputes and audit errors, with a defined end, as the ACM Code asks (“retention and disposal periods… clearly defined”). Data that no longer exists cannot leak.',
            evidence: ['dpa2012', 'acm2018', 'npcCctv2024'],
            weight: 'Minor (+5) across privacy, security and governance: a sound default rather than a strong protection. Minor (−5) effectiveness: less history for analysis.',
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
          effects: { PR: -5, CS: -5, EF: 5 },
          rationale: {
            why: 'Longer than attendance disputes need, so the data is exposed for longer than its purpose requires. It allows year-level analysis of attendance.',
            evidence: ['dpa2012', 'npcCctv2024'],
            weight: 'Minor (±5): a modest extension beyond what the purpose needs.',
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
          effects: { PR: -20, CS: -10, GV: -10, SA: -5, SU: -5, EF: 5 },
          rationale: {
            why: 'NPC Circular 2024-02 says retention “shall not be determined based solely on the storage capacity”. A permanent record of where every student was is what the Supreme Court in Ople v. Torres feared: “a devastating dossier against unsuspecting citizens”, leaving people “burdened by an unerasable record” of their past, which also weighs on how freely they act. The longer data exists, the longer it can be stolen, and a face cannot be changed after a breach.',
            evidence: ['dpa2012', 'npcCctv2024', 'ople1998', 'biostar2019'],
            weight: 'Major (−20) privacy: no end date has no legal footing for this purpose. Moderate (−10) security and governance; minor (−5) autonomy (a record that never fades) and sustainability (storage grows forever).',
            concepts: ['T3 Monitoring checklist: Retention, Secondary use', 'T3 Profiling', 'T4 CIA triad'],
            assumptions: 'Ople concerned a national ID order, not a school; it is used for the Court’s reasoning about dossiers, by analogy.',
            limitations: 'The storage energy cost is small and qualitative.',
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
      options: [
        {
          id: 'manual',
          label: 'Manual: a person confirms every match',
          detail: 'No absence or security flag counts until a trained staff member confirms it.',
          effects: { GV: 10, EQ: 10, PR: -5, SU: -5, EF: -10 },
          rationale: {
            why: 'UNESCO’s principle of human oversight and the ACM Code’s “avenue for redress” both call for people who can question and override the system, and NIST notes that “what matters then is the human response”. It protects most the students the system misreads. Costs: more staff see students’ faces and match results, and reviewing takes time and salary. Reviewers make mistakes too: passport officers accepted 14% of fraudulent photos in one study.',
            evidence: ['unesco2021', 'acm2018', 'nist8280', 'white2014'],
            weight: 'Moderate (+10) governance and equity: human review creates opportunities to identify and correct errors, although not every error will necessarily be detected. Moderate (−10) effectiveness: slower and costly. Minor (−5) privacy (more eyes) and sustainability (staff cost).',
            concepts: ['T5 Human oversight and determination', 'T5 Responsibility and accountability', 'T2 Justice and fairness lens'],
            assumptions: 'Reviewers are trained and have enough time (see interaction I6 for when they do not).',
            limitations: 'Does not model reviewer fatigue beyond interaction I6.',
            owner: OWNER,
          },
        },
        {
          id: 'semi',
          label: 'Semi-automated: a person reviews flags and appeals',
          detail: 'Routine matches count automatically; security flags and student appeals go to a person.',
          effects: { GV: 5, EQ: 5, EF: -5 },
          rationale: {
            why: 'A person checks the decisions with the most at stake and any decision a student contests, which gives an avenue for redress without reviewing everything.',
            evidence: ['unesco2021', 'acm2018', 'topic5'],
            weight: 'Minor (±5): partial oversight, partial cost.',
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
          effects: { GV: -20, EQ: -10, EF: 10 },
          rationale: {
            why: 'No one can examine, question or override the system, against UNESCO’s principle of human oversight and the ACM Code’s call for redress. A wrongly marked absence or a false flag stands, and errors fall unevenly between groups. A student could still go to court: the Supreme Court held in Vivares v. St. Theresa’s College that the writ of habeas data reaches “a private individual or entity engaged in the gathering, collecting or storing of data”. But a court case is no substitute for a person checking. It is fast and cheap, which is the effectiveness gain.',
            evidence: ['unesco2021', 'acm2018', 'topic5', 'vivares2014', 'nist8280'],
            weight: 'Major (−20) governance: no one checks the machine. Moderate (−10) equity: uncorrected errors land on the groups misread most. Moderate (+10) effectiveness.',
            concepts: ['T5 Human oversight and determination (the rubber-stamp problem)', 'T5 Bias and discrimination', 'T2 Duties and rights lens'],
            assumptions: 'Automated decisions have consequences (attendance grades, security responses).',
            limitations: 'In Vivares the students lost; it shows the remedy exists, not that it succeeds.',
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
      options: [
        {
          id: 'onprem',
          label: 'On-premise (campus servers)',
          detail: 'The university runs its own servers and encrypts stored templates.',
          effects: { CS: 5, GV: 5, SU: -10, EF: -5 },
          rationale: {
            why: 'Keeping data in-house, encrypted, follows NPC Circular 2024-02 (footage “shall be encrypted”) and the duty of care for security. The university can see and answer for its own system. But it must buy, power, cool and replace its own servers, and only 22.3% of the world’s e-waste was formally recycled in 2022.',
            evidence: ['npcCctv2024', 'dpa2012', 'ewaste2024', 'topic4'],
            weight: 'Moderate (−10) sustainability: dedicated hardware and its replacement cycle. Minor (+5) security and governance; minor (−5) effectiveness (slower to scale).',
            concepts: ['T4 Duty of care', 'T4 Security by design', 'T6 Maintenance and sustainability'],
            assumptions: 'The university has staff to patch and monitor the servers. Without them, in-house can be less secure than a good vendor.',
            limitations: 'Environmental impact depends on server efficiency, electricity sources, hardware lifespan and workload. On-premises storage is not necessarily less sustainable than cloud storage.',
            owner: OWNER,
          },
        },
        {
          id: 'cloud',
          label: 'Cloud-based (third-party vendor)',
          detail: 'A commercial vendor stores templates and runs matching in its data centre.',
          effects: { CS: -10, PR: -5, GV: -5, EF: 10 },
          rationale: {
            why: 'Government policy pushes this way: the DICT’s Cloud First policy, as amended in 2020, covers “state universities and colleges”. Cloud services scale and are maintained by the vendor. But a third party holding every student’s face widens who can lose it (the BioStar 2 leak exposed face and fingerprint data of over a million people), and the university remains accountable: a breach must still be reported to the NPC.',
            evidence: ['dictCloud2020', 'biostar2019', 'npcBreach2016', 'dpa2012'],
            weight: 'Moderate (−10) security and (+10) effectiveness. Minor (−5) privacy and governance: less direct control over a third party.',
            concepts: ['T4 CIA triad', 'T4 Incident response', 'T3 Data privacy vs data protection'],
            assumptions: 'A typical commercial vendor, not one with independently audited security.',
            limitations: 'We could not open the DICT circular itself, so the model makes no claim about where sensitive data must physically be stored. Cloud infrastructure is not automatically more sustainable either: its impact depends on data-centre efficiency, electricity sources, network traffic and workload.',
            owner: OWNER,
          },
        },
      ],
    },

    // ---------------------------------------------------------------- Purpose
    {
      id: 'purpose',
      label: 'Purpose',
      question: 'What will the face data be used for?',
      options: [
        {
          id: 'security',
          label: 'Security only',
          detail: 'Faces are checked only to keep banned or unknown people out.',
          effects: { PR: 5, GV: 5, EF: -10 },
          rationale: {
            why: 'A single declared purpose is what the Data Privacy Act calls legitimate purpose, and it limits secondary use (Topic 3’s monitoring checklist). The university gives up the attendance benefit. The security gain itself is limited: New York found 70% of school shooters were current students.',
            evidence: ['dpa2012', 'topic3', 'nyIts2023'],
            weight: 'Moderate (−10) effectiveness: no attendance benefit. Minor (+5) privacy and governance.',
            concepts: ['T3 Legitimate purpose', 'T3 Monitoring checklist: Purpose, Secondary use'],
            assumptions: 'The purpose is written down, published and respected.',
            limitations: 'Does not model how much a security system deters incidents.',
            owner: OWNER,
          },
        },
        {
          id: 'secatt',
          label: 'Security + attendance',
          detail: 'Faces also record class attendance.',
          effects: { PR: -5, EQ: -5, SA: -5, EF: 10 },
          rationale: {
            why: 'Attendance means every student is identified every class day, and each error becomes a recorded absence. Errors are not spread evenly: false non-matches differ between groups. It saves class time, which is the effectiveness gain.',
            evidence: ['nist8280', 'nyIts2023', 'dpa2012'],
            weight: 'Moderate (+10) effectiveness. Minor (−5) privacy, equity and autonomy: more identification, more chances for error.',
            concepts: ['T3 Purpose and necessity', 'T5 Bias and discrimination'],
            assumptions: 'Attendance affects grades or standing, so errors matter to students.',
            limitations: 'Does not model how often errors occur; only that they fall unevenly.',
            owner: OWNER,
          },
        },
        {
          id: 'behaviour',
          label: 'Security + attendance + behaviour analytics',
          detail: 'The system also infers attention, mood or “suspicious” behaviour from faces and movement.',
          effects: { PR: -20, SA: -20, EQ: -10, GV: -10, SU: -5, EF: 5 },
          rationale: {
            why: 'Inferring emotions or behaviour goes far beyond identifying someone. The EU AI Act prohibits emotion recognition in education institutions; no Philippine law does, which is a policy vacuum in Moor’s sense (Topic 1), and a reminder that legal is not the same as ethical (Topic 2). Student monitoring has documented harms: teachers reported students contacted by law enforcement, and LGBTQ+ students outed. It needs more computing. The effectiveness gain is small because behaviour inference has not been shown to predict real incidents.',
            evidence: ['euAiAct2024', 'cdt2023', 'unesco2021', 'topic1', 'topic2'],
            weight: 'Major (−20) privacy and autonomy: the system now reads inner states, not just identity. Moderate (−10) equity and governance. Minor (+5) effectiveness; minor (−5) sustainability.',
            concepts: ['T1 Policy vacuum', 'T2 Legal is not ethical', 'T3 Profiling', 'T5 Bias and discrimination'],
            assumptions: 'The EU AI Act is not Philippine law; it is used as a benchmark of international judgment.',
            limitations: 'The CDT survey is from the United States.',
            owner: OWNER,
          },
        },
      ],
    },

    // ---------------------------------------------------------------- Governance
    {
      id: 'governance',
      label: 'Governance & Oversight',
      question: 'How is the system assessed and held to account?',
      options: [
        {
          id: 'none',
          label: 'None (vendor black box)',
          detail: 'The university trusts the vendor. No assessment is done or published.',
          effects: { GV: -20, EQ: -5, EF: 5 },
          rationale: {
            why: 'NPC Circular 2024-02 expects a privacy impact assessment for video analytics, and the NIST AI Risk Management Framework expects risks to be mapped and measured. Without one, no one outside the vendor knows how accurate the system is, or for whom it fails. The Supreme Court’s objection in Ople v. Torres applies: “It does not provide who shall control and access the data, under what circumstances and for what purpose.” It is faster to launch.',
            evidence: ['npcCctv2024', 'nistAiRmf2023', 'ople1998', 'topic5'],
            weight: 'Major (−20) governance: no assessment, no published rules. Minor (−5) equity: hidden error gaps persist. Minor (+5) effectiveness: quicker rollout.',
            concepts: ['T5 Transparency and explainability', 'T5 Responsibility and accountability', 'T1 Policy vacuum'],
            assumptions: 'The vendor does not publish independent test results on its own.',
            limitations: 'Does not distinguish between vendors.',
            owner: OWNER,
          },
        },
        {
          id: 'pia',
          label: 'Privacy Impact Assessment before launch',
          detail: 'The university completes a privacy impact assessment before switching the system on.',
          effects: { GV: 10, PR: 5 },
          rationale: {
            why: 'The NPC expects a privacy impact assessment for processing systems and names facial recognition as privacy-intrusive; NPC Circular 2024-02 requires one for video analytics. It forces the university to state the purpose, risks and safeguards before launch.',
            evidence: ['npcPia2017', 'npcCctv2024', 'topic6'],
            weight: 'Moderate (+10) governance: a legal expectation met. Minor (+5) privacy.',
            concepts: ['T6 Privacy by design', 'T3 Transparency'],
            assumptions: 'The assessment is genuine, not a formality, and is updated when the system changes.',
            limitations: 'An assessment alone does not measure bias between groups.',
            owner: OWNER,
          },
        },
        {
          id: 'audit',
          label: 'PIA + independent audit + published rules',
          detail: 'A pilot first; an outside party measures errors for each group; the rules and results are published.',
          effects: { GV: 20, EQ: 10, PR: -5, SU: -5, EF: -10 },
          rationale: {
            why: 'Topic 6 teaches staged deployment with a way to roll back. NIST reports error rates per demographic group, and an independent audit can find the gaps a vendor would not report. Published rules let students know what they can contest. The catch: measuring errors per group means collecting demographic labels, which is itself sensitive data, so equity trades against privacy. Pilots and audits cost time and money.',
            evidence: ['topic6', 'nist8280', 'npcPia2017', 'acm2018'],
            weight: 'Major (+20) governance: assessed, audited and public. Moderate (+10) equity: gaps get measured. Moderate (−10) effectiveness: slower rollout. Minor (−5) privacy and sustainability.',
            concepts: ['T6 Testing and staged deployment', 'T6 Transparency and documentation', 'T5 Fairness and non-discrimination'],
            assumptions: 'The audit can stop or change the rollout.',
            limitations: 'Does not model the audit’s quality or independence.',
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
      pair: ['coverage', 'consent'],
      branches: [
        {
          when: { coverage: ['campus'], consent: ['optin', 'optout'] },
          effects: { PR: -10, GV: -10 },
          label: 'Campus-wide cameras with opt-in or opt-out',
        },
      ],
      rationale: {
        why: 'To skip students who did not consent, a camera that identifies everyone in a room must first scan their faces too, and there is no route through campus around the cameras. Consent becomes nominal. NPC Circular 2024-02 asks for less intrusive means; regulators abroad already doubted student consent because of the power imbalance.',
        evidence: ['npcCctv2024', 'swedishDpa2019', 'nyIts2023'],
        weight: 'Moderate (−10) privacy and governance: the consent option’s benefit is largely cancelled, not reversed.',
        concepts: ['T3 Meaningful consent', 'T3 Proportionality'],
        assumptions: 'The system cannot reliably avoid scanning non-enrolled students.',
        limitations: 'A system that discards non-enrolled faces at once would reduce, not remove, this effect.',
        owner: OWNER,
      },
    },
    {
      id: 'I2',
      title: 'What purpose does consent stretch to?',
      pair: ['purpose', 'consent'],
      branches: [
        {
          when: { purpose: ['behaviour'], consent: ['mandatory'] },
          effects: { EQ: -10, PR: -15 },
          label: 'Mandatory enrolment for behaviour analytics',
        },
        {
          when: { purpose: ['secatt', 'behaviour'], consent: ['optin'] },
          effects: { EF: -10, SU: -5 },
          label: 'Attendance by face, but only for those who opt in',
        },
      ],
      rationale: {
        why: 'Forcing every student into a system that infers behaviour removes any choice over the most intrusive use; the EU bans this use in schools outright. At the other end, opt-in attendance means running two attendance systems side by side: the face system for some, an alternative for the rest.',
        evidence: ['euAiAct2024', 'unesco2021', 'swedishDpa2019', 'nyIts2023'],
        weight: 'Strong (−15) privacy and moderate (−10) equity for the forced-analytics branch. Moderate (−10) effectiveness and minor (−5) sustainability for running parallel systems.',
        concepts: ['T3 Secondary use', 'T2 Duties and rights lens', 'T6 Maintenance and sustainability'],
        assumptions: 'With opt-in, a meaningful share of students choose the alternative.',
        limitations: 'Branches are checked in order; only one can fire.',
        owner: OWNER,
      },
    },
    {
      id: 'I3',
      title: 'Automated attendance turns errors into absences',
      pair: ['review', 'purpose'],
      branches: [
        {
          when: { review: ['auto'], purpose: ['secatt', 'behaviour'] },
          effects: { EQ: -15 },
          label: 'Fully automated attendance',
        },
      ],
      rationale: {
        why: 'When no one checks, every false non-match becomes a recorded absence, and error rates differ between demographic groups, so the absences fall unevenly. Commercial face analysis has shown error gaps as wide as 34.7% against 0.8% between groups.',
        evidence: ['nist8280', 'buolamwini2018'],
        weight: 'Strong (−15) equity: a repeated, recorded harm landing on identifiable groups.',
        concepts: ['T5 Bias and discrimination', 'T5 Human oversight', 'T2 Justice and fairness lens'],
        assumptions: 'Attendance counts towards grades or standing.',
        limitations: 'Buolamwini and Gebru measured gender classification, not identity matching; NIST is the main source for matching errors.',
        owner: OWNER,
      },
    },
    {
      id: 'I4',
      title: 'How long, and who holds it',
      pair: ['storage', 'retention'],
      branches: [
        {
          when: { storage: ['cloud'], retention: ['perpetual'] },
          effects: { CS: -15, PR: -10 },
          label: 'A vendor keeps faces forever',
        },
        {
          when: { storage: ['onprem'], retention: ['perpetual'] },
          effects: { SU: -10, CS: -5 },
          label: 'Campus servers keep faces forever',
        },
      ],
      rationale: {
        why: 'Breach exposure grows with both the number of parties holding data and the time they hold it; a vendor holding every face forever combines both, and faces cannot be reset (BioStar 2, Clearview). Keeping everything in-house forever means storage that only grows, and old systems that must be patched for as long as the data lives.',
        evidence: ['biostar2019', 'clearview2020', 'dpa2012', 'iea2025', 'ewaste2024'],
        weight: 'Strong (−15) security and moderate (−10) privacy for the vendor branch. Moderate (−10) sustainability and minor (−5) security for the in-house branch.',
        concepts: ['T4 CIA triad', 'T4 Duty of care', 'T6 Maintenance and sustainability'],
        assumptions: 'The size is a judgment; the direction (risks compound) is well supported.',
        limitations: 'No breach probability is modelled.',
        owner: OWNER,
      },
    },
    {
      id: 'I5',
      title: 'A long memory for behaviour builds a profile',
      pair: ['retention', 'purpose'],
      branches: [
        {
          when: { purpose: ['behaviour'], retention: ['year', 'perpetual'] },
          effects: { SA: -15, EQ: -5 },
          label: 'Behaviour analytics kept for a year or more',
        },
      ],
      rationale: {
        why: 'Behaviour data kept over time becomes a profile of each student: who is “inattentive”, who is “suspicious”, across years. This is the “devastating dossier” the Supreme Court warned of in Ople v. Torres, and monitoring records have already been used against students (CDT).',
        evidence: ['ople1998', 'cdt2023'],
        weight: 'Strong (−15) autonomy: a lasting record shapes how students behave. Minor (−5) equity.',
        concepts: ['T3 Profiling', 'T3 Secondary use'],
        assumptions: 'Longer histories are used to compare students over time.',
        limitations: 'Function creep is a risk, not a certainty.',
        owner: OWNER,
      },
    },
    {
      id: 'I6',
      title: 'Too many matches for people to check',
      pair: ['review', 'coverage'],
      branches: [
        {
          when: { review: ['manual'], coverage: ['campus'] },
          effects: { EF: -10, GV: -5 },
          label: 'Every match reviewed by hand, campus-wide',
        },
      ],
      rationale: {
        why: 'Campus-wide identification produces far more matches than staff can check, so reviewers start to accept what the machine says. Automation bias is well documented: people follow automated advice even when it is wrong.',
        evidence: ['skitka1999', 'goddard2012', 'white2014'],
        weight: 'Moderate (−10) effectiveness: the review backlog slows everything. Minor (−5) governance: review becomes rubber-stamping.',
        concepts: ['T5 Overreliance', 'T5 Human oversight (the rubber-stamp problem)'],
        assumptions: 'Staff numbers do not grow with camera coverage.',
        limitations: 'Does not model reviewer numbers.',
        owner: OWNER,
      },
    },
    {
      id: 'I7',
      title: 'No one can see it and no one checks it',
      pair: ['governance', 'review'],
      branches: [
        {
          when: { governance: ['none'], review: ['auto'] },
          effects: { GV: -15, EQ: -5 },
          label: 'Black box with no human review',
        },
      ],
      rationale: {
        why: 'Each condition is already penalised. Together they leave no point of accountability at all: no one has assessed the system, and no one checks its decisions. The NIST AI RMF, the ACM Code and UNESCO all ask that someone be answerable.',
        evidence: ['nistAiRmf2023', 'acm2018', 'unesco2021'],
        weight: 'Strong (−15) governance: accountability disappears, not just weakens. Minor (−5) equity.',
        concepts: ['T5 Responsibility and accountability', 'T1 Policy vacuum'],
        assumptions: 'No outside body reviews the system either.',
        limitations: 'Court remedies (habeas data) still exist outside the system.',
        owner: OWNER,
      },
    },
    {
      id: 'I8',
      title: 'Streaming every camera to a data centre',
      pair: ['coverage', 'storage'],
      branches: [
        {
          when: { coverage: ['campus'], storage: ['cloud'] },
          effects: { SU: -10 },
          label: 'Campus-wide video analysed in the cloud',
        },
      ],
      rationale: {
        why: 'Identifying faces from every room in the cloud means sending continuous video off-site, adding network traffic and data-centre load. Data centres used about 1.5% of the world’s electricity in 2024, and the IEA projects that use to more than double by 2030.',
        evidence: ['iea2025'],
        weight: 'Moderate (−10) sustainability: QUALITATIVE, a reasoned judgment, not a measured value.',
        concepts: ['T5 Sustainability', 'T6 Maintenance and sustainability'],
        assumptions: 'Video is analysed off-site, not reduced on the camera first.',
        limitations: 'No credible figure compares cloud and on-site video analytics for a campus.',
        owner: OWNER,
      },
    },
  ],

  // Non-numeric warnings shown beside the scores.
  flags: [
    {
      id: 'emotion',
      when: { purpose: ['behaviour'] },
      title: 'Emotion and behaviour recognition: banned in EU schools, unregulated here',
      body: 'The EU AI Act (Art. 5(1)(f)) prohibits AI that infers emotions in education institutions. No Philippine law does: a policy vacuum. Legal is not the same as ethical.',
      evidence: ['euAiAct2024', 'topic1', 'topic2'],
    },
    {
      id: 'no-pia',
      when: { governance: ['none'] },
      title: 'No privacy impact assessment',
      body: 'NPC Circular 2024-02 treats facial recognition as video analytics and expects a privacy impact assessment for it. Running it as a black box falls short of the regulator’s expectations.',
      evidence: ['npcCctv2024', 'npcPia2017'],
    },
    {
      id: 'consent-imbalance',
      when: { consent: ['optin', 'optout'] },
      title: 'Consent between a school and its students is weak',
      body: 'The Data Privacy Act requires consent to be “freely given, specific, informed”. Regulators in Sweden and France rejected student consent because of the imbalance between school and student. Under opt-out, silence is treated as agreement, which is weaker still.',
      evidence: ['dpa2012', 'swedishDpa2019', 'cnil2019'],
    },
    {
      id: 'no-alternative',
      when: { consent: ['mandatory'] },
      title: 'No non-biometric alternative',
      body: 'NPC Circular 2024-02 asks whether the purpose could be met by less intrusive means. Regulators abroad found that attendance can be taken with ID cards.',
      evidence: ['npcCctv2024', 'cnil2019'],
    },
    {
      id: 'retention',
      when: { retention: ['perpetual'] },
      title: 'Retention beyond the purpose',
      body: 'The Data Privacy Act allows keeping personal data only as long as necessary for its purpose, and NPC Circular 2024-02 says retention must not be set by storage capacity.',
      evidence: ['dpa2012', 'npcCctv2024'],
    },
    {
      id: 'no-oversight',
      when: { review: ['auto'] },
      title: 'No human oversight',
      body: 'UNESCO’s Recommendation on the Ethics of AI says people must be able to oversee and override AI decisions, and the ACM Code asks for an avenue for redress. Here a wrong decision stands until a student challenges it.',
      evidence: ['unesco2021', 'acm2018'],
    },
    {
      id: 'breach-duty',
      when: { storage: ['cloud'] },
      title: 'The university still answers for a vendor’s breach',
      body: 'Using a vendor does not move responsibility. Under NPC Circular 16-03, a personal data breach must be reported to the National Privacy Commission within 72 hours.',
      evidence: ['npcBreach2016', 'dpa2012'],
    },
  ],

  presets: [
    {
      id: 'balanced',
      label: 'Balanced',
      inspiredBy: 'Our own hypothetical design: the simulator’s starting point',
      config: { ...defaults },
      note: 'A middle path on every decision. It shows that “moderate” settings still trade some rights for some effectiveness.',
    },
    {
      id: 'ph-proposal',
      label: 'Typical PH state-university proposal',
      inspiredBy: 'Our own hypothetical: what a vendor might pitch to a Philippine state university',
      config: {
        consent: 'mandatory',
        coverage: 'common',
        retention: 'year',
        review: 'semi',
        storage: 'cloud',
        purpose: 'secatt',
        governance: 'pia',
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
        purpose: 'security',
        governance: 'none',
      },
      evidence: ['nyclu2020', 'nysed2023'],
      note: 'A district spent about $1.4 million on cameras that scanned faces against a “hot list” and kept data about 60 days; New York later banned facial recognition in schools. Review and storage settings are our assumptions.',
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
        purpose: 'security',
        governance: 'audit',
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
        purpose: 'behaviour',
        governance: 'none',
      },
      note: 'Every option chosen for coverage and convenience. Several indicators fall below the bottom of the scale.',
    },
  ],
};
