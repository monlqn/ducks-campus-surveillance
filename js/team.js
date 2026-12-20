// The group. One place for names: the Home page and the contributions table read this file.
// The brief requires full names on Home. `work` is the member's two biggest contributions, each naming the `parts`
// label it summarises (so it carries that label's icon); it shows under the name on Home and References. `photo` is a 400 px square crop the member sent for the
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
    work: [{ part: 'Project setup', text: 'Project setup' }, { part: 'Website redesign', text: 'Website design' }],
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
    work: [{ part: 'Website development', text: 'Website build' }, { part: 'Scoring matrix', text: 'Eight-indicator matrix' }],
    photo: './img/team/legaspi.webp',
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
    work: [{ part: 'Video production', text: 'Video production' }, { part: 'Ethical analysis', text: 'Ethical analysis' }],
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
    work: [{ part: 'Project planning', text: 'Project planning' }, { part: 'Scoring matrix', text: 'Scoring' }],
    photo: './img/team/urag.webp',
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
    work: [{ part: 'Model content', text: 'The model’s rules' }, { part: 'Proofreading', text: 'Proofreading' }],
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

// The group's recorded presentation, played on Home. Its five parts and their presenters are read off the video's
// own captions; `at` is where each part begins, in seconds. `by` is a member's name exactly as in `members`, so the
// part carries that member's photo. The file is a re-encode of the group's edited video (1080p, sound untouched)
// sized under GitHub's 100 MB limit for one file. `card` is when the video shows its own name card for the part (in
// seconds, read off the frames): bottom left, so the site's captions rise above it then (js/home.js).
export const presentation = {
  src: './video/ducks-presentation.mp4',
  length: 715,
  parts: [
    { at: 0, title: 'Introduction', by: 'Urag, Joshua Alexis M.', card: [8.5, 14.5] },
    { at: 113, title: 'Key stakeholders and ethical concerns', by: 'Valencia, Blessed', card: [113, 118.5] },
    { at: 225, title: 'Model walkthrough', by: 'Laquian, Rheimon J.', card: [225, 230] },
    { at: 385, title: 'Website and simulator demonstration', by: 'Legaspi, Charmaine Andrea G.', card: [385, 390] },
    { at: 556, title: 'Ethical insights, limitations and conclusion', by: 'Simon, Marizen G.', card: [556.5, 561] },
  ],
};
