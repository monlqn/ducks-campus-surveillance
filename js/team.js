// The group. One place for names: the Home page and the contributions table read this file.
// The brief requires full names on Home. `role` is the member's main work in a few words, drawn only from their own
// `parts`; it shows under the name on Home and References. `photo` is a 400 px square crop the member sent for the
// site (img/team/, no metadata, named by surname); without one, the page shows the member's initials.

export const group = {
  name: 'DUCKS',
  meaning: 'Digital Users Concerned with Keeping Standards',
  course: 'IS 201 Computer Ethics',
  school: 'University of the Philippines Open University',
  term: 'First semester, AY 2026–2027',
};

export const members = [
  {
    name: 'Laquian, Rheimon J.',
    role: 'Project setup, research, the website design and visuals',
    photo: './img/team/laquian.webp',
    parts: [
      'Project setup: set up the GitHub repository, GitHub Pages hosting and automated checks, checked the build against the course brief, and kept the README up to date',
      'Research: took part in brainstorming the simulator’s decisions and indicators, compiled the evidence bank, and led a review that corrected claims and scores the sources did not support',
      'Website redesign: rebuilt the simulator as a guided flow (one decision at a time, with a live score meter, a setup bar and an explanation for every change), redesigned the other three pages, and built the shared header, footer and phone menu',
      'Visuals and AI use: made the logo, the opening gate video and the decision illustrations with AI tools, and wrote the AI-use declaration',
      'Video presentation: wrote and presented the model walkthrough: the indicators, how a score is calculated and weighted, and the rules and their interactions',
    ],
  },
  {
    name: 'Legaspi, Charmaine Andrea G.',
    role: 'Website build, the eight-indicator matrix, source checks and proofreading',
    parts: [
      'Scoring matrix: helped brainstorm the simulator’s decisions and indicators, rebuilt the scoring matrix into its final eight-indicator version, and wrote the interaction legend',
      'Website development: built the first version of the four-page website, the simulator and the scoring engine, with its automated tests',
      'Website improvements: applied the final matrix to the site and improved the simulator layout',
      'Proofreading: corrected scoring and text errors, clarified explanations, and reviewed the How the Model Works page',
      'Sources and checks: tied each warning to its exact legal provision, removed sources that did not support the case, and added checks for broken links and accessibility',
      'Documentation: rewrote the README and the contributing guide for the static site',
      'Video presentation: wrote and presented the website and simulator demo',
    ],
  },
  {
    name: 'Simon, Marizen G.',
    role: 'Video production, ethical analysis and the simulator’s limitations',
    photo: './img/team/simon.webp',
    parts: [
      'Video production: coordinated the group video (each part’s timing, collecting the recordings, keeping to deadlines) and edited all five members’ recordings into one final video, embedded on the Home page',
      'Script review: read the other members’ scripts and helped keep the video consistent before recording',
      'Ethical analysis: wrote and presented the ethical insights and the limitations of the simulator, and closed the video with the group’s conclusion',
      'Research: helped brainstorm the simulator’s decisions and indicators, and researched sources for the ethical insights and limitations',
      'Feedback: reviewed the website and gave feedback on the scoring matrix',
    ],
  },
  {
    name: 'Urag, Joshua Alexis M.',
    role: 'Project planning, the scores for every option and background research',
    parts: [
      'Project planning: helped brainstorm the simulator’s decisions and indicators, and set up the group’s planning sheet and the first layout of the scoring matrix',
      'Scoring matrix: entered the first full set of scores and interactions for every decision option',
      'Research: researched the scenario’s background and legal context for the video’s introduction',
      'Video presentation: wrote and presented the introduction, the scenario and its context',
      'Feedback: reviewed the website and gave feedback on the scoring matrix',
    ],
  },
  {
    name: 'Valencia, Blessed',
    role: 'Model content, proofreading and stakeholder research',
    photo: './img/team/valencia.webp',
    parts: [
      'Model content: made the rules on opt-out, data retention, human review and storage more precise, and clarified that neither cloud nor on-premises storage is automatically more sustainable',
      'Proofreading: rewrote the Home, Simulator and How the Model Works text to be clearer, more formal and more accurate',
      'Research: helped brainstorm the simulator’s decisions and indicators, and researched sources for the stakeholders and their ethical concerns',
      'Feedback: gave feedback on the scoring matrix, and reviewed the Home page, which led to its redesign as a shorter landing page',
      'Video presentation: wrote and presented the stakeholders and their ethical concerns',
    ],
  },
];
