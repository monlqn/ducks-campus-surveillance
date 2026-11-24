// THE MODEL. This one file drives the simulator, the "How the model works" page, and the tests.
//
// Editing guide for the group (see CONTRIBUTING.md):
// - You may freely rewrite any `why`, `assumptions`, `detail`, `label`, `title`, `body` or `note` text.
// - Set `owner` to your name when you have reviewed a rule and can defend it on video.
// - Changing a number in `effects` changes the scores: run `pnpm test` afterwards. Allowed sizes are
//   5 (minor), 10 (moderate), 20 (major); interactions may also use 15.
// - Every key in `evidence` must exist in references.ts.
// All numbers are HYPOTHETICAL judgments on a fixed scale, not measurements or predictions.

import type { Config, Model } from './types';

const OWNER = 'unassigned';

const defaults: Config = {
  purpose: 'attendance',
  matching: 'one-to-one',
  participation: 'consent',
  review: 'spot',
  processing: 'campus',
  retention: 'semester',
  governance: 'pia',
};

export const model: Model = {
  baseline: 50,
  defaults,

  indicators: [
    {
      key: 'EQ',
      name: 'Equity and Social Justice',
      short: 'Equity',
      measures:
        'Who bears the errors and burdens: demographic gaps in false matches, students who cover their faces (niqab, hijab, medical masks), students with facial differences, and whether an equal alternative exists.',
    },
    {
      key: 'GV',
      name: 'Technology Governance and Responsible Innovation',
      short: 'Governance',
      measures:
        'Accountability, human oversight, transparency, the ability to contest a decision, and whether the system was assessed and audited before and during use.',
    },
    {
      key: 'SU',
      name: 'Computing and Sustainability',
      short: 'Sustainability',
      measures:
        'Energy and computing load, new hardware and the e-waste it becomes, and the financial cost to a public university (environmental, social and economic sustainability).',
    },
    {
      key: 'PR',
      name: 'Privacy and Digital Rights',
      short: 'Privacy',
      measures:
        'Proportionality, data minimization, legitimate purpose, meaningful choice, and freedom from the chilling effect of being constantly identified.',
    },
    {
      key: 'CS',
      name: 'Cybersecurity',
      short: 'Security',
      measures:
        'Exposure of face templates to breach or misuse (confidentiality, integrity, availability). A leaked face cannot be reset like a password.',
    },
    {
      key: 'EF',
      name: 'Effectiveness',
      short: 'Effectiveness',
      measures:
        'Value to the university: attendance accuracy and coverage, usefulness for campus security, and speed. The counterweight that makes the trade-offs real.',
    },
  ],

  variables: [
    {
      id: 'purpose',
      label: 'Purpose',
      question: 'What will the face data be used for?',
      options: [
        {
          id: 'attendance',
          label: 'Attendance only',
          detail: 'Faces are used only to record class attendance.',
          effects: { PR: 10, GV: 5, EF: -5 },
          rationale: {
            why: 'A single, declared purpose is what the Data Privacy Act calls legitimate purpose: data is processed only for what was stated. It also limits what can go wrong. The university gives up the security uses that a watchlist would add.',
            evidence: ['dpa2012', 'topic3'],
            assumptions: 'Assumes the purpose is written down, communicated and actually respected; a stated purpose that quietly expands later behaves like the options below.',
            owner: OWNER,
          },
        },
        {
          id: 'watchlist',
          label: 'Attendance + security watchlist',
          detail: 'Cameras also check faces against a list of people flagged by campus security.',
          effects: { PR: -10, EQ: -10, CS: -5, EF: 5 },
          rationale: {
            why: 'A watchlist turns every passer-by into a search subject. False matches differ by 10 to over 100 times across demographic groups, so wrongful flags fall unevenly. The security gain is modest: New York found that 70% of school shooters from 1980 to 2019 were current students, whom a watchlist of outsiders would not catch. A list of flagged people is also a sensitive database worth stealing.',
            evidence: ['nist8280', 'nyIts2023', 'biostar2019'],
            assumptions: 'Assumes a watchlist curated by campus security, not a police database. The size of the security gain is a judgment; it depends on who is on the list.',
            owner: OWNER,
          },
        },
        {
          id: 'analytics',
          label: 'Attendance + watchlist + behaviour analytics',
          detail: 'The system also infers attention, mood or "suspicious" behaviour from faces and movement.',
          effects: { PR: -20, EQ: -10, GV: -10, CS: -5, SU: -5, EF: 5 },
          rationale: {
            why: 'Inferring emotions or behaviour goes far beyond identifying someone. The EU AI Act prohibits emotion recognition in education institutions, an international benchmark for how serious this is. Student monitoring already has documented harms, such as students being reported to law enforcement and LGBTQ+ students being outed. It also needs more computing than identification alone.',
            evidence: ['euAiAct2024', 'cdt2023', 'nyIts2023'],
            assumptions: 'The EU AI Act is not Philippine law; it is used as a benchmark of international judgment. The effectiveness gain is kept small because behaviour inference is not shown to predict real incidents.',
            owner: OWNER,
          },
        },
      ],
    },
    {
      id: 'matching',
      label: 'Matching mode',
      question: 'How does the system recognise faces?',
      options: [
        {
          id: 'one-to-one',
          label: '1:1 verification at a gate',
          detail: 'A student presents their ID; the camera checks that the face matches that one record.',
          effects: { PR: 10, EQ: 5, EF: 5 },
          rationale: {
            why: 'Verification compares a face against one claimed identity, with the student aware and cooperating. New York\'s review found one-to-one matching "could reduce privacy concerns", and the EU AI Act excludes verification from its high-risk list for remote biometric identification. A cooperating student who is not recognised can simply try again, which keeps false rejections cheap.',
            evidence: ['nyIts2023', 'euAiAct2024', 'nist8280'],
            assumptions: 'Assumes gates where students stop briefly. Accuracy still varies by group and with masks; the benefit is that errors are visible and correctable on the spot.',
            owner: OWNER,
          },
        },
        {
          id: 'one-to-many',
          label: '1:N identification from cameras',
          detail: 'Cameras in classrooms and around campus identify everyone in view against the full student database.',
          effects: { PR: -20, EQ: -10, CS: -5, SU: -10, EF: 10 },
          rationale: {
            why: 'Identifying everyone in view means every student is searched all the time, without stopping or consenting. New York found one-to-many matching more error-prone. Being constantly identifiable changes behaviour: after the 2013 surveillance revelations, views of sensitive Wikipedia articles fell by about 20 to 30%. It needs a central gallery of every enrolled face and continuous video analysis. It does cover far more, which is why effectiveness rises.',
            evidence: ['nyIts2023', 'nist8280', 'penney2016', 'biostar2019', 'iea2025'],
            assumptions: 'The chilling-effect evidence comes from online behaviour, not campuses; we assume the mechanism (people avoid what they think is watched) carries over. The energy cost is qualitative: no credible figure exists for campus video analytics.',
            owner: OWNER,
          },
        },
      ],
    },
    {
      id: 'participation',
      label: 'Participation',
      question: 'Can a student choose not to be scanned?',
      options: [
        {
          id: 'mandatory',
          label: 'Mandatory for everyone',
          detail: 'Every student must enrol their face. There is no other way to record attendance.',
          effects: { PR: -10, EQ: -10, EF: 10 },
          rationale: {
            why: 'With no alternative, students who are misrecognised more often carry the cost: face coverings such as a niqab or a medical mask raised error rates to between 5% and 50% in NIST tests, and accuracy varies by demographic group. Regulators in Sweden and France found that attendance can be taken by less intrusive means, so making face scanning compulsory is hard to justify as necessary.',
            evidence: ['nist8311', 'nist8280', 'swedishDpa2019', 'cnil2019'],
            assumptions: 'NIST tested digitally applied masks, not religious face coverings; we assume coverings that hide the nose and mouth behave similarly.',
            owner: OWNER,
          },
        },
        {
          id: 'consent',
          label: 'Consent form',
          detail: 'Students sign a form agreeing to face scanning at enrolment.',
          effects: { GV: 5, EF: 5 },
          rationale: {
            why: 'A documented consent process improves transparency a little. But it adds nothing to privacy here: Sweden\'s regulator, France\'s CNIL and the Marseille court all rejected student consent because of the "clear imbalance" between a school and its students. A student who needs to graduate cannot freely say no. The Data Privacy Act defines consent as "freely given, specific, informed".',
            evidence: ['swedishDpa2019', 'cnil2019', 'marseille2020', 'dpa2012', 'topic3'],
            assumptions: 'Assumes consent is a condition of normal enrolment with no real alternative. If refusing carried no penalty, this would behave like the opt-out option.',
            owner: OWNER,
          },
        },
        {
          id: 'opt-out',
          label: 'Opt-out with an equal ID-card alternative',
          detail: 'Students may use an ID card instead, with no penalty or extra hassle.',
          effects: { PR: 10, EQ: 10, SU: -5, EF: -5 },
          rationale: {
            why: 'An equal alternative is what CNIL named as the less intrusive option (badges), and NPC Circular 2024-02 asks whether the purpose could be met "by any other less intrusive means". Students who are misrecognised, or who cover their faces, are not forced into the system. Running two attendance systems costs more and leaves gaps in coverage.',
            evidence: ['cnil2019', 'npcCctv2024', 'nist8311'],
            assumptions: 'Assumes the ID option is truly equal: no longer queues and no stigma for using it. A second-class alternative would erase much of the equity gain.',
            owner: OWNER,
          },
        },
      ],
    },
    {
      id: 'review',
      label: 'Human review',
      question: 'Does a person check what the system decides?',
      options: [
        {
          id: 'none',
          label: 'None: decisions are automatic',
          detail: 'Absences and security flags are recorded without anyone checking.',
          effects: { GV: -20, EQ: -5, EF: 5 },
          rationale: {
            why: 'UNESCO\'s principle of human oversight says people must be able to examine, question and override an AI system, and the ACM Code says fair processes need "some avenue for redress". With no review, a wrongly marked absence or a false security flag stands. It is fast and cheap, which is the effectiveness gain.',
            evidence: ['unesco2021', 'acm2018', 'topic5'],
            assumptions: 'Assumes automatic decisions have consequences (attendance grades, security responses). If the output were only advisory, the governance penalty would be smaller.',
            owner: OWNER,
          },
        },
        {
          id: 'spot',
          label: 'Spot checks',
          detail: 'Staff sample some decisions from time to time.',
          effects: {},
          rationale: {
            why: 'Occasional sampling can catch systematic problems but not individual errors. We treat it as the neutral reference point for oversight.',
            evidence: ['unesco2021', 'topic5'],
            assumptions: 'Neutral by construction: the other two options are scored relative to this one.',
            owner: OWNER,
          },
        },
        {
          id: 'all-appeal',
          label: 'Every flag reviewed, with appeal',
          detail: 'A person checks every flag before it counts, and students can appeal.',
          effects: { GV: 10, EQ: 10, PR: -5, SU: -5, EF: -5 },
          rationale: {
            why: 'Reviewing every flag and allowing appeals gives each student a way to contest an error, which matters most for the groups the system misreads. NIST notes that for candidate lists "what matters then is the human response". It has costs: more staff see students\' faces and match results (more privileged access to protect), and reviewers take time and salary.',
            evidence: ['acm2018', 'nist8280', 'topic4', 'unesco2021'],
            assumptions: 'Assumes reviewers are trained and have time. Human reviewers are not perfect; see the interaction with 1:N matching.',
            owner: OWNER,
          },
        },
      ],
    },
    {
      id: 'processing',
      label: 'Processing and storage',
      question: 'Where are face templates stored and matched?',
      options: [
        {
          id: 'cloud',
          label: 'Cloud vendor',
          detail: 'A commercial vendor stores templates and runs matching in its data centre.',
          effects: { CS: -10, SU: -10, GV: -5, EF: 5 },
          rationale: {
            why: 'A third party holding every student\'s face widens who can lose it: the BioStar 2 leak exposed face and fingerprint data of over a million people. Data centres used about 1.5% of the world\'s electricity in 2024 and demand is rising. The university also controls less. Cloud services scale easily, which helps effectiveness.',
            evidence: ['biostar2019', 'iea2025', 'npcBreach2016'],
            assumptions: 'Assumes a typical commercial vendor, not one with independently audited security. The energy effect is qualitative.',
            owner: OWNER,
          },
        },
        {
          id: 'campus',
          label: 'Campus server, encrypted',
          detail: 'The university runs its own server and encrypts stored templates.',
          effects: { CS: 5, SU: -5, GV: 5 },
          rationale: {
            why: 'Keeping data in-house under encryption follows NPC Circular 2024-02 (footage "shall be encrypted") and the Data Privacy Act\'s duty to apply reasonable security measures. The university can see and answer for its own system. It still needs hardware and staff to run it.',
            evidence: ['npcCctv2024', 'dpa2012', 'topic4'],
            assumptions: 'Assumes the university has the staff to patch and monitor the server. Without them, in-house can be less secure than a good vendor.',
            owner: OWNER,
          },
        },
        {
          id: 'on-device',
          label: 'On each student\'s smart ID card',
          detail: 'The template lives on the student\'s own card and is matched at the gate, with no central copy.',
          effects: { CS: 10, PR: 10, SU: -5, EF: -5 },
          rationale: {
            why: 'With no central database there is nothing large to breach, and the student physically holds their own template. New York noted that storing data locally rather than in the cloud reduces risk. The cost is a new smart card for every student, with the manufacturing, cost and e-waste that brings, and only gate-style checks are possible.',
            evidence: ['nyIts2023', 'ewaste2024', 'topic6'],
            assumptions: 'Assumes cards are replaced every few years. Matching at the card still allows spoofing at the gate; presentation-attack detection is imperfect.',
            owner: OWNER,
          },
        },
      ],
    },
    {
      id: 'retention',
      label: 'Retention',
      question: 'How long are face data and match records kept?',
      options: [
        {
          id: 'delete',
          label: 'Delete right after each match',
          detail: 'Images and match records are discarded as soon as attendance is recorded.',
          effects: { PR: 10, CS: 10, GV: -10, EF: -5 },
          rationale: {
            why: 'The Data Privacy Act says data should be kept "only for as long as necessary", and data that no longer exists cannot leak. But deleting every record means there is nothing to investigate when a student disputes an absence and nothing to audit for bias: privacy here trades directly against accountability.',
            evidence: ['dpa2012', 'acm2018', 'topic3'],
            assumptions: 'Applies to images and match logs; the enrolled template itself is kept while the student is enrolled.',
            owner: OWNER,
          },
        },
        {
          id: 'semester',
          label: 'One semester',
          detail: 'Match records are kept until the end of the term, then deleted.',
          effects: { GV: 5 },
          rationale: {
            why: 'Keeping records for one term leaves time to handle appeals and audit errors while still having a defined end, as the ACM Code asks ("retention and disposal periods… clearly defined").',
            evidence: ['acm2018', 'npcCctv2024'],
            assumptions: 'Assumes deletion at term end is actually carried out and checked.',
            owner: OWNER,
          },
        },
        {
          id: 'indefinite',
          label: 'Indefinitely',
          detail: 'Records are kept with no end date.',
          effects: { PR: -20, CS: -10, SU: -5, EF: 5 },
          rationale: {
            why: 'Keeping biometric records forever builds a permanent history of where every student was, which invites new uses later. NPC Circular 2024-02 says retention "shall not be determined based solely on the storage capacity". The longer data exists, the longer it can be stolen, and faces cannot be changed. Long histories have some analytical value.',
            evidence: ['dpa2012', 'npcCctv2024', 'nyIts2023'],
            assumptions: 'The storage energy cost is small and qualitative; the main harms are privacy and exposure.',
            owner: OWNER,
          },
        },
      ],
    },
    {
      id: 'governance',
      label: 'Governance',
      question: 'How is the system assessed and held accountable?',
      options: [
        {
          id: 'black-box',
          label: 'Vendor black box',
          detail: 'The university trusts the vendor; no assessment or testing is published.',
          effects: { GV: -20, EQ: -5 },
          rationale: {
            why: 'Without an assessment no one outside the vendor can see how accurate the system is or for whom it fails. Topic 5 lists transparency and explainability among UNESCO\'s principles, and NIST\'s AI Risk Management Framework expects risks to be mapped and measured. Hidden error gaps tend to persist.',
            evidence: ['topic5', 'unesco2021', 'nistAiRmf2023'],
            assumptions: 'Assumes the vendor does not publish independent test results by itself.',
            owner: OWNER,
          },
        },
        {
          id: 'pia',
          label: 'Published privacy impact assessment',
          detail: 'The university completes and publishes a privacy impact assessment before launch.',
          effects: { GV: 10, PR: 5 },
          rationale: {
            why: 'The National Privacy Commission expects a privacy impact assessment for processing systems and lists facial recognition as privacy-intrusive technology; NPC Circular 2024-02 requires one for video analytics. Publishing it lets students see the risks and the safeguards.',
            evidence: ['npcPia2017', 'npcCctv2024'],
            assumptions: 'Assumes the assessment is genuine, not a formality, and is updated when the system changes.',
            owner: OWNER,
          },
        },
        {
          id: 'audit',
          label: 'Assessment + staged pilot + independent bias audit',
          detail: 'Start with a small pilot, have an outside party measure errors for each group, then decide whether to expand.',
          effects: { GV: 20, EQ: 10, PR: -5, SU: -5, EF: -5 },
          rationale: {
            why: 'Topic 6 teaches staged deployment: test with real users, with a way to roll back. NIST reports error rates per demographic group, and an independent audit can catch the gaps a vendor would not report. The catch: measuring errors per group means collecting demographic labels, which is itself sensitive data. Equity trades against privacy. Pilots and audits also cost time and money.',
            evidence: ['topic6', 'nist8280', 'npcPia2017'],
            assumptions: 'Assumes the audit results can stop or change the rollout. An audit with no power to change anything would be worth far less.',
            owner: OWNER,
          },
        },
      ],
    },
  ],

  interactions: [
    {
      id: 'I1',
      title: 'Crowd scanning makes human review matter more',
      pair: ['matching', 'review'],
      branches: [
        { when: { matching: ['one-to-many'], review: ['none'] }, effects: { EQ: -15 }, label: '1:N scanning with no human review' },
        { when: { matching: ['one-to-many'], review: ['spot'] }, effects: { EQ: -5 }, label: '1:N scanning with only spot checks' },
      ],
      rationale: {
        why: 'In 1:N scanning, false matches land on people who never stepped forward, and NIST found false-positive rates differ by 10 to over 100 times across groups. Without review those errors stand. Review only partly helps: in one study, passport officers accepted 14% of fraudulent photos. So review reduces the harm but does not remove it.',
        evidence: ['nist8280', 'white2014'],
        assumptions: 'Assumes reviewers are similar to trained passport officers. With full review and appeal, no extra penalty applies, but the matching penalty itself remains.',
        owner: OWNER,
      },
    },
    {
      id: 'I2',
      title: 'Opting out means little when cameras scan everyone',
      pair: ['matching', 'participation'],
      branches: [
        { when: { matching: ['one-to-many'], participation: ['opt-out'] }, effects: { PR: -10, EQ: -5 }, label: '1:N scanning cancels most of the opt-out' },
        { when: { matching: ['one-to-many'], participation: ['consent'] }, effects: { GV: -5 }, label: '1:N scanning hollows out consent' },
      ],
      rationale: {
        why: 'A camera that identifies everyone in view also scans students who opted out or refused consent. New York\'s report on biometrics in schools describes how this kind of surveillance erodes student anonymity. Opt-out keeps part of its value: the ID-card alternative still spares students a misrecognised attendance record. So under 1:N scanning, opt-out still beats consent on equity, but consent costs less.',
        evidence: ['nyIts2023', 'cnil2019'],
        assumptions: 'Assumes the system cannot reliably skip opted-out students. A system that discards non-enrolled faces immediately would reduce, not remove, this effect.',
        owner: OWNER,
      },
    },
    {
      id: 'I3',
      title: 'Consent does not stretch to new purposes',
      pair: ['purpose', 'participation'],
      branches: [
        { when: { purpose: ['watchlist', 'analytics'], participation: ['consent'] }, effects: { GV: -10, PR: -5 }, label: 'Consent collected for attendance, used for more' },
      ],
      rationale: {
        why: 'Consent is only valid for what people were told. Students who sign up for attendance have not agreed to a watchlist or behaviour analysis; using their consent for that is function creep. The consent was already weak because of the power imbalance between school and student.',
        evidence: ['dpa2012', 'swedishDpa2019', 'cnil2019', 'topic3'],
        assumptions: 'Assumes the consent form describes attendance first and other uses vaguely, if at all.',
        owner: OWNER,
      },
    },
    {
      id: 'I4',
      title: 'A third party holding faces forever',
      pair: ['processing', 'retention'],
      branches: [
        { when: { processing: ['cloud'], retention: ['indefinite'] }, effects: { CS: -15 }, label: 'Cloud vendor keeps records indefinitely' },
      ],
      rationale: {
        why: 'Breach exposure grows with both the number of parties holding data and the time they hold it. A vendor keeping every student\'s biometric records forever combines both. Unlike a password, a leaked face cannot be reset, as the BioStar 2 leak showed.',
        evidence: ['biostar2019', 'nyIts2023', 'npcBreach2016'],
        assumptions: 'The size of the extra penalty is a judgment; the direction (risks compound) is well supported.',
        owner: OWNER,
      },
    },
    {
      id: 'I5',
      title: 'Streaming every camera to a data centre',
      pair: ['matching', 'processing'],
      branches: [
        { when: { matching: ['one-to-many'], processing: ['cloud'] }, effects: { SU: -10 }, label: '1:N video analysed in the cloud' },
      ],
      rationale: {
        why: 'Identifying faces from campus cameras in the cloud means sending continuous video off-site to be analysed, adding network traffic and data-centre load. The IEA projects data-centre electricity use to more than double by 2030.',
        evidence: ['iea2025'],
        assumptions: 'QUALITATIVE: no credible figure compares campus video analytics in the cloud with on-site processing, so this rule is a reasoned judgment, not a measured value.',
        qualitative: true,
        owner: OWNER,
      },
    },
    {
      id: 'I6',
      title: 'No one can see it and no one checks it',
      pair: ['governance', 'review'],
      branches: [
        { when: { governance: ['black-box'], review: ['none'] }, effects: { GV: -10 }, label: 'Black-box system with no human review' },
      ],
      rationale: {
        why: 'When the system is a black box and no person checks its decisions, nobody can see errors and nobody answers for them. This is what Moor called a policy vacuum (Topic 1), and it violates UNESCO\'s principle that humans remain accountable.',
        evidence: ['topic1', 'unesco2021', 'topic5'],
        assumptions: 'Each condition alone is already penalised; this extra penalty reflects that together they leave no point of accountability at all.',
        owner: OWNER,
      },
    },
  ],

  // The operator's calls on alerts. Scored once, at the end of the shift, so a score never reveals mid-shift whether
  // an alert was right. Each rule scores one call; the totals depend on how many alerts the operator decided.
  decisions: [
    {
      id: 'decision-confirm-false',
      choice: 'confirm',
      truth: 'false',
      label: 'You confirmed a wrong match',
      effects: { EQ: -6, GV: -4 },
      rationale: {
        why: 'Confirming a false alert turns the machine\'s error into a consequence for a person who did nothing. People tend to accept an automated recommendation even when it is wrong: in Skitka et al.\'s simulator study, decision aids led to errors of commission, and a systematic review found the same automation bias across fields. The errors fall hardest on the people the system misreads most often, which is the equity cost; the governance cost is a review that did not review.',
        evidence: ['skitka1999', 'goddard2012', 'nist8280', 'topic5'],
        assumptions: 'Scores one call. Illustrative weights: we do not claim a measured size for the harm of one wrongful confirmation.',
        qualitative: true,
        owner: OWNER,
      },
    },
    {
      id: 'decision-confirm-true',
      choice: 'confirm',
      truth: 'true',
      label: 'You confirmed a right match',
      effects: { CS: 4, EF: 2 },
      rationale: {
        why: 'When the alert is right, acting on it is what the system is for: a real risk is handled and quickly. NIST notes that for candidate lists "what matters then is the human response"; here the response was correct.',
        evidence: ['nist8280'],
        assumptions: 'Scores one call. Assumes the stated reason for the alert (attendance or a campus ban) is lawful and proportionate.',
        qualitative: true,
        owner: OWNER,
      },
    },
    {
      id: 'decision-review-false',
      choice: 'review',
      truth: 'false',
      label: 'You sent a wrong match for review',
      effects: { EF: -2, PR: -1 },
      rationale: {
        why: 'A second check catches the error, which is what human oversight is for (UNESCO; the ACM Code\'s avenue for redress). It costs time and staff, and one more person sees the person\'s face and match record.',
        evidence: ['unesco2021', 'acm2018', 'topic5'],
        assumptions: 'Scores one call. Assumes the second reviewer is trained and has time; the outcome text shows what the delay cost the person.',
        qualitative: true,
        owner: OWNER,
      },
    },
    {
      id: 'decision-review-true',
      choice: 'review',
      truth: 'true',
      label: 'You sent a right match for review',
      effects: { EF: -2, PR: -1, CS: 2 },
      rationale: {
        why: 'The second check confirms the alert, so the risk is handled, later than it could have been. Review is the cautious choice: it is rarely wrong and always slow.',
        evidence: ['unesco2021', 'nist8280'],
        assumptions: 'Scores one call. Assumes the delay does not let the risk escalate.',
        qualitative: true,
        owner: OWNER,
      },
    },
    {
      id: 'decision-dismiss-false',
      choice: 'dismiss',
      truth: 'false',
      label: 'You dismissed a wrong match',
      effects: { EQ: 3 },
      rationale: {
        why: 'Overriding the machine when it is wrong is the human oversight UNESCO asks for: the person is not treated as the match said. Automation bias research shows this is the harder call to make (Goddard et al., 2012).',
        evidence: ['unesco2021', 'goddard2012'],
        assumptions: 'Scores one call. The operator had no more evidence than the match score, so this is judgment, not knowledge.',
        qualitative: true,
        owner: OWNER,
      },
    },
    {
      id: 'decision-dismiss-true',
      choice: 'dismiss',
      truth: 'true',
      label: 'You dismissed a right match',
      effects: { CS: -8 },
      rationale: {
        why: 'Waving through a correct alert lets a real risk onto campus, or lets a real absence stand unrecorded. Distrusting the machine has a cost too, which is why no single habit (always confirm, always dismiss) is safe.',
        evidence: ['goddard2012', 'topic4'],
        assumptions: 'Scores one call. Assumes the alert\'s reason is real and serious enough to act on.',
        qualitative: true,
        owner: OWNER,
      },
    },
  ],

  flags: [
    {
      id: 'emotion',
      when: { purpose: ['analytics'] },
      title: 'Emotion recognition in schools is banned in the EU',
      body: 'The EU AI Act (Art. 5(1)(f)) prohibits AI that infers emotions in education institutions. It is not Philippine law, but it shows how seriously other jurisdictions treat this use. Legal is not the same as ethical: what is allowed here may still be wrong.',
      evidence: ['euAiAct2024', 'topic2'],
    },
    {
      id: 'no-pia',
      when: { governance: ['black-box'] },
      title: 'No privacy impact assessment',
      body: 'NPC Circular 2024-02 treats facial recognition as video analytics and expects a privacy impact assessment for it; NPC Advisory 2017-03 names facial recognition as privacy-intrusive technology. Running this as a black box falls short of the regulator\'s expectations.',
      evidence: ['npcCctv2024', 'npcPia2017'],
    },
    {
      id: 'consent-imbalance',
      when: { participation: ['consent'] },
      title: 'Student consent may not count',
      body: 'Regulators in Sweden and France, and a court in Marseille, rejected student consent for facial recognition because students cannot freely refuse their school. The Data Privacy Act requires consent to be "freely given". A signed form is not the same as a free choice.',
      evidence: ['swedishDpa2019', 'cnil2019', 'marseille2020', 'dpa2012'],
    },
    {
      id: 'no-alternative',
      when: { participation: ['mandatory'] },
      title: 'A less intrusive option exists',
      body: 'NPC Circular 2024-02 asks whether the purpose could be met by less intrusive means. Sweden\'s regulator and CNIL both said attendance can be taken without facial recognition, for example with ID badges.',
      evidence: ['npcCctv2024', 'swedishDpa2019', 'cnil2019'],
    },
    {
      id: 'retention',
      when: { retention: ['indefinite'] },
      title: 'No end date for biometric records',
      body: 'The Data Privacy Act limits retention to "as long as necessary", and NPC Circular 2024-02 says retention must not be set by storage capacity. Indefinite retention of faces has no clear legal footing.',
      evidence: ['dpa2012', 'npcCctv2024'],
    },
    {
      id: 'no-oversight',
      when: { review: ['none'] },
      title: 'No human in the loop',
      body: 'UNESCO\'s Recommendation on the Ethics of AI says humans must be able to oversee and override AI decisions, and the ACM Code asks for an avenue for redress. Here a wrong decision stands until someone notices.',
      evidence: ['unesco2021', 'acm2018'],
    },
    {
      id: 'breach-duty',
      when: { processing: ['cloud'] },
      title: 'Breach duties still sit with the university',
      body: 'Using a vendor does not move responsibility: under NPC Circular 16-03 a personal data breach must be reported to the National Privacy Commission within 72 hours. The university answers for its vendor\'s security.',
      evidence: ['npcBreach2016', 'dpa2012'],
    },
  ],

  presets: [
    {
      id: 'operator-shift',
      label: 'Operator shift',
      inspiredBy: 'A fictional shift at the CampusID desk',
      config: {
        purpose: 'watchlist',
        matching: 'one-to-many',
        participation: 'consent',
        review: 'all-appeal',
        processing: 'campus',
        retention: 'semester',
        governance: 'pia',
      },
      note: 'Not a real school\'s case: the setup the simulator opens on, so you can take the operator\'s seat. Cameras identify everyone, a watchlist is in use, and every flag waits for a person: you.',
    },
    {
      id: 'lockport',
      label: 'Lockport-style',
      inspiredBy: 'Lockport City School District, New York (2019–2020)',
      config: {
        purpose: 'watchlist',
        matching: 'one-to-many',
        participation: 'mandatory',
        review: 'none',
        processing: 'cloud',
        retention: 'semester',
        governance: 'black-box',
      },
      note: 'A district spent about $1.4 million on cameras that scanned students\' faces against a "hot list"; New York later banned facial recognition in schools. Settings not documented in the sources (processing, review) are our assumptions.',
    },
    {
      id: 'skelleftea',
      label: 'Skellefteå-style trial',
      inspiredBy: 'Skellefteå school, Sweden (2019)',
      config: {
        purpose: 'attendance',
        matching: 'one-to-many',
        participation: 'consent',
        review: 'spot',
        processing: 'campus',
        retention: 'semester',
        governance: 'black-box',
      },
      note: 'A three-week trial took attendance of 22 students with a classroom camera, based on consent. Sweden\'s regulator fined the school board SEK 200,000. Review, storage and retention settings are our assumptions.',
    },
    {
      id: 'privacy-first',
      label: 'Privacy-first',
      inspiredBy: 'Our own design: the most protective options',
      config: {
        purpose: 'attendance',
        matching: 'one-to-one',
        participation: 'opt-out',
        review: 'all-appeal',
        processing: 'on-device',
        retention: 'delete',
        governance: 'audit',
      },
      note: 'Every option chosen to protect students. Watch what it costs in effectiveness and sustainability, and how deleting everything weakens accountability.',
    },
    {
      id: 'security-max',
      label: 'Security-max',
      inspiredBy: 'Our own design: maximum coverage',
      config: {
        purpose: 'analytics',
        matching: 'one-to-many',
        participation: 'mandatory',
        review: 'none',
        processing: 'cloud',
        retention: 'indefinite',
        governance: 'black-box',
      },
      note: 'Every option chosen for coverage and convenience. Several indicators go beyond the bottom of the scale.',
    },
  ],
};

/** The setup the simulator opens on: a fictional operator's shift, not a real case. */
export const OPERATOR_SHIFT = 'operator-shift';
