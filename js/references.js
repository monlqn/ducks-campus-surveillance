// Every source the site cites. js/model.js and the pages cite these by key.
//
// RULE (group DUCKS): a source goes in here only after a member has opened it and logged it in
// knowledge-base/evidence.md with the date. Status values:
//   'VERIFIED'              the primary source was opened and the cited claim found in it
//   'VERIFIED (secondary)'  the primary could not be opened; the claim was confirmed in a reputable secondary source
//   'Course lesson'         an IS 201 lesson (Pugoy, 2026a–f) or a source the lessons themselves cite
// Never invent a citation, page number or URL.

/** @typedef {'VERIFIED' | 'VERIFIED (secondary)' | 'Course lesson'} ReferenceStatus */
/**
 * @typedef {object} Reference
 * @property {string} cite   Short in-text citation, e.g. "Grother et al. (2019)".
 * @property {string} apa    Full APA 7 reference, without the URL (the page appends it).
 * @property {string} url    A working link.
 * @property {ReferenceStatus} status
 */

export const STATUSES = ['VERIFIED', 'VERIFIED (secondary)', 'Course lesson'];

/** @returns {Reference} */
const lesson = (n, title, letter) => ({
  cite: `Pugoy (2026${letter})`,
  apa: `Pugoy, R. A. (2026${letter}). Topic ${n}: ${title} [Lesson]. IS 201 Computer Ethics, University of the Philippines Open University.`,
  url: `https://reinald-dp.github.io/is201/topic${n}.html`,
  status: 'Course lesson',
});

/** @type {Record<string, Reference>} */
export const references = {
  // Course lessons
  topic1: lesson(1, 'Foundations of computer ethics', 'a'),
  topic2: lesson(2, 'Ethical frameworks and professional responsibility', 'b'),
  topic3: lesson(3, 'Privacy, data, and digital rights', 'c'),
  topic4: lesson(4, 'Cybersecurity and cyberethics', 'd'),
  topic5: lesson(5, 'AI ethics', 'e'),
  topic6: lesson(6, 'Software development ethics', 'f'),

  // Accuracy and bias
  nist8280: {
    cite: 'Grother et al. (2019)',
    apa: 'Grother, P., Ngan, M., & Hanaoka, K. (2019). Face recognition vendor test (FRVT) Part 3: Demographic effects (NISTIR 8280). National Institute of Standards and Technology.',
    url: 'https://doi.org/10.6028/NIST.IR.8280',
    status: 'VERIFIED',
  },
  nist8311: {
    cite: 'NIST (2020)',
    apa: "National Institute of Standards and Technology. (2020, July 27). NIST launches studies into masks' effect on face recognition software [News release on NISTIR 8311].",
    url: 'https://www.nist.gov/news-events/news/2020/07/nist-launches-studies-masks-effect-face-recognition-software',
    status: 'VERIFIED',
  },
  white2014: {
    cite: 'White et al. (2014)',
    apa: "White, D., Kemp, R. I., Jenkins, R., Matheson, M., & Burton, A. M. (2014). Passport officers' errors in face matching. PLoS ONE, 9(8), e103510.",
    url: 'https://doi.org/10.1371/journal.pone.0103510',
    status: 'VERIFIED',
  },
  buolamwini2018: {
    cite: 'Buolamwini & Gebru (2018)',
    apa: 'Buolamwini, J., & Gebru, T. (2018). Gender shades: Intersectional accuracy disparities in commercial gender classification. Proceedings of Machine Learning Research, 81, 77–91.',
    url: 'https://proceedings.mlr.press/v81/buolamwini18a.html',
    status: 'VERIFIED',
  },

  // Schools and universities
  swedishDpa2019: {
    cite: 'Swedish Authority for Privacy Protection (2019)',
    apa: "Swedish Authority for Privacy Protection. (2019, August 21). Facial recognition in school renders Sweden's first GDPR fine (Decision DI-2019-2221).",
    url: 'https://imy.se/en/about-us/arkiv/nyhetsarkiv/facial-recognition-in-school-renders-swedens-first-gdpr-fine',
    status: 'VERIFIED',
  },
  cnil2019: {
    cite: 'CNIL (2019)',
    apa: 'Commission nationale de l’informatique et des libertés. (2019, October 29). Expérimentation de la reconnaissance faciale dans deux lycées : la CNIL précise sa position.',
    url: 'https://cnil.fr/fr/node/918',
    status: 'VERIFIED',
  },
  marseille2020: {
    cite: 'Le Monde Informatique (2020)',
    apa: 'Le Monde Informatique. (2020, March 3). Reconnaissance faciale : la justice invalide l’expérience marseillaise et niçoise.',
    url: 'https://www.lemondeinformatique.fr/actualites/lire-reconnaissance-faciale-la-justice-invalide-l-experience-marseillaise-et-nicoise-78311.html',
    status: 'VERIFIED (secondary)',
  },
  nyclu2020: {
    cite: 'NYCLU (2020)',
    apa: 'New York Civil Liberties Union. (2020, June 22). NYCLU sues New York State Education Department over approval of facial recognition system in Lockport [Press release].',
    url: 'https://www.nyclu.org/press-release/nyclu-sues-new-york-state-education-department-over-approval-facial-recognition',
    status: 'VERIFIED',
  },
  nyIts2023: {
    cite: 'NY ITS (2023)',
    apa: 'New York State Office of Information Technology Services. (2023). Use of biometric identifying technology in schools.',
    url: 'https://its.ny.gov/system/files/documents/2023/08/biometrics-report-final-2023.pdf',
    status: 'VERIFIED',
  },
  nysed2023: {
    cite: 'Bond, Schoeneck & King (2023)',
    apa: "Bond, Schoeneck & King. (2023). Update on the Commissioner of Education's determination of the use of biometric technology in schools.",
    url: 'https://www.bsk.com/news-events-videos/update-on-the-commissioner-of-education-rsquo-s-determination-of-the-use-of-biometric-technology-in-schools',
    status: 'VERIFIED (secondary)',
  },
  ucla2020: {
    cite: 'Hatmaker (2020)',
    apa: 'Hatmaker, T. (2020, February 19). UCLA backtracks on plan for campus facial recognition tech. TechCrunch.',
    url: 'https://techcrunch.com/2020/02/19/ucla-facial-recognition-tech',
    status: 'VERIFIED (secondary)',
  },
  oaic2024: {
    cite: 'OAIC (2024)',
    apa: "Office of the Australian Information Commissioner. (2024, November 19). Bunnings breached Australians' privacy with facial recognition tool [Media release].",
    url: 'https://www.oaic.gov.au/news/media-centre/bunnings-breached-australians-privacy-with-facial-recognition-tool',
    status: 'VERIFIED',
  },

  // Philippine law and the National Privacy Commission
  dpa2012: {
    cite: 'RA 10173 (2012)',
    apa: 'Republic of the Philippines. (2012). Republic Act No. 10173: Data Privacy Act of 2012.',
    url: 'https://lawphil.net/statutes/repacts/ra2012/ra_10173_2012.html',
    status: 'VERIFIED',
  },
  ra10175: {
    cite: 'RA 10175 (2012)',
    apa: 'Republic of the Philippines. (2012). Republic Act No. 10175: Cybercrime Prevention Act of 2012.',
    url: 'https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/50264',
    status: 'Course lesson',
  },
  npcCctv2024: {
    cite: 'NPC (2024)',
    apa: 'National Privacy Commission. (2024). NPC Circular No. 2024-02: Closed-circuit television (CCTV) systems.',
    url: 'https://privacy.gov.ph/wp-content/uploads/2024/08/NPC-Circular-No.-2024-02-CCTV-Systems.pdf',
    status: 'VERIFIED',
  },
  npcPia2017: {
    cite: 'NPC (2017)',
    apa: 'National Privacy Commission. (2017). NPC Advisory No. 2017-03: Guidelines on privacy impact assessments.',
    url: 'https://privacy.gov.ph/wp-content/uploads/2022/01/3rdToolkit_0618.pdf',
    status: 'VERIFIED',
  },
  npcBreach2016: {
    cite: 'NPC (2016)',
    apa: 'National Privacy Commission. (2016). NPC Circular No. 16-03: Personal data breach management.',
    url: 'https://privacy.gov.ph/wp-content/uploads/2022/01/3rdToolkit_0618.pdf',
    status: 'VERIFIED',
  },

  // Philippine Constitution, cases, statutes and policy (human-checked 2026-12-03; see evidence.md §9)
  constitution1987: {
    cite: 'Phil. Const. (1987)',
    apa: 'The Constitution of the Republic of the Philippines. (1987). Art. III, Secs. 2–3; Art. XIV, Sec. 5(2).',
    url: 'https://lawphil.net/consti/cons1987.html',
    status: 'VERIFIED',
  },
  ople1998: {
    cite: 'Ople v. Torres (1998)',
    apa: 'Ople v. Torres, G.R. No. 127685 (Supreme Court of the Philippines, En Banc, July 23, 1998).',
    url: 'https://lawphil.net/judjuris/juri1998/jul1998/gr_127685_1998.html',
    status: 'VERIFIED',
  },
  vivares2014: {
    cite: 'Vivares v. St. Theresa’s College (2014)',
    apa: 'Vivares v. St. Theresa’s College, G.R. No. 202666 (Supreme Court of the Philippines, Third Division, September 29, 2014).',
    url: 'https://lawphil.net/judjuris/juri2014/sep2014/gr_202666_2014.html',
    status: 'VERIFIED',
  },
  ra11055: {
    cite: 'RA 11055 (2018)',
    apa: 'Republic of the Philippines. (2018). Republic Act No. 11055: Philippine Identification System Act.',
    url: 'https://lawphil.net/statutes/repacts/ra2018/ra_11055_2018.html',
    status: 'VERIFIED',
  },
  ra10931: {
    cite: 'RA 10931 (2017)',
    apa: 'Republic of the Philippines. (2017). Republic Act No. 10931: Universal Access to Quality Tertiary Education Act.',
    url: 'https://lawphil.net/statutes/repacts/ra2017/ra_10931_2017.html',
    status: 'VERIFIED',
  },
  upDnd2021: {
    cite: 'Regidor (2021)',
    apa: 'Regidor, A. E. (2021, January 20). UPD contests DND MOA abrogation. UPDate Online, University of the Philippines Diliman.',
    url: 'https://upd.edu.ph/upd-contests-dnd-moa-abrogation',
    status: 'VERIFIED',
  },
  dictCloud2020: {
    cite: 'Mercurio (2020)',
    apa: 'Mercurio, R. (2020, June 14). DICT amends cloud-first policy. The Philippine Star.',
    url: 'https://www.philstar.com/business/2020/06/14/2020659/dict-amends-cloud-first-policy',
    status: 'VERIFIED (secondary)',
  },

  // International governance
  euAiAct2024: {
    cite: 'EU AI Act (2024)',
    apa: 'European Parliament & Council of the European Union. (2024). Regulation (EU) 2024/1689 laying down harmonised rules on artificial intelligence (Artificial Intelligence Act).',
    url: 'https://artificialintelligenceact.eu/article/5/',
    status: 'VERIFIED',
  },
  gdprArt9: {
    cite: 'GDPR (2016)',
    apa: 'European Parliament & Council of the European Union. (2016). Regulation (EU) 2016/679 (General Data Protection Regulation), Article 9: Processing of special categories of personal data.',
    url: 'https://gdpr-info.eu/art-9-gdpr/',
    status: 'VERIFIED',
  },

  // Security
  biostar2019: {
    cite: 'O’Neill (2019)',
    apa: 'O’Neill, P. H. (2019, August 14). Data leak exposes unchangeable biometric data of over 1 million people. MIT Technology Review.',
    url: 'https://www.technologyreview.com/2019/08/14/133723/data-leak-exposes-unchangeable-biometric-data-of-over-1-million-people/',
    status: 'VERIFIED (secondary)',
  },
  clearview2020: {
    cite: 'Bonifacic (2020)',
    apa: 'Bonifacic, I. (2020, February 26). Facial recognition startup Clearview AI says its full client list was stolen. Engadget.',
    url: 'https://www.engadget.com/2020/02/26/clearview-ai-client-list-exposure/',
    status: 'VERIFIED (secondary)',
  },
  nist8491: {
    cite: 'NIST (2023)',
    apa: "National Institute of Standards and Technology. (2023, September 20). What's wrong with this picture? [News release on NISTIR 8491, presentation attack detection].",
    url: 'https://www.nist.gov/node/1824606',
    status: 'VERIFIED',
  },

  // Sustainability
  iea2025: {
    cite: 'IEA (2025)',
    apa: 'International Energy Agency. (2025). Energy and AI.',
    url: 'https://www.iea.org/reports/energy-and-ai/executive-summary',
    status: 'VERIFIED',
  },
  ewaste2024: {
    cite: 'ITU & UNITAR (2024)',
    apa: 'International Telecommunication Union & United Nations Institute for Training and Research. (2024). Global e-waste monitor 2024.',
    url: 'https://unitar.org/about/news-stories/press/global-e-waste-monitor-2024-electronic-waste-rising-five-times-faster-documented-e-waste-recycling',
    status: 'VERIFIED',
  },

  // Social effects
  penney2016: {
    cite: 'Penney (2016)',
    apa: 'Penney, J. W. (2016). Chilling effects: Online surveillance and Wikipedia use. Berkeley Technology Law Journal, 31(1), 117–182.',
    url: 'https://btlj.org/data/articles2016/vol31/31_1/0117_0182_Penney_ChillingEffects_WEB.pdf',
    status: 'VERIFIED',
  },
  cdt2023: {
    cite: 'CDT (2023)',
    apa: 'Center for Democracy & Technology. (2023). Off task: EdTech threats to student privacy and equity in the age of AI.',
    url: 'https://cdt.org/wp-content/uploads/2023/09/091923-CDT-Off-Task-web.pdf',
    status: 'VERIFIED',
  },

  // Codes and frameworks
  // Human oversight: automation bias
  skitka1999: {
    cite: 'Skitka et al. (1999)',
    apa: 'Skitka, L. J., Mosier, K. L., & Burdick, M. (1999). Does automation bias decision-making? International Journal of Human-Computer Studies, 51(5), 991–1006.',
    url: 'https://doi.org/10.1006/ijhc.1999.0252',
    status: 'VERIFIED (secondary)',
  },
  goddard2012: {
    cite: 'Goddard et al. (2012)',
    apa: 'Goddard, K., Roudsari, A., & Wyatt, J. C. (2012). Automation bias: A systematic review of frequency, effect mediators, and mitigators. Journal of the American Medical Informatics Association, 19(1), 121–127.',
    url: 'https://doi.org/10.1136/amiajnl-2011-000089',
    status: 'VERIFIED',
  },
  acm2018: {
    cite: 'ACM (2018)',
    apa: 'Association for Computing Machinery. (2018). ACM code of ethics and professional conduct.',
    url: 'https://www.acm.org/code-of-ethics',
    status: 'VERIFIED',
  },
  unesco2021: {
    cite: 'UNESCO (2021)',
    apa: 'UNESCO. (2021). Recommendation on the ethics of artificial intelligence.',
    url: 'https://unesdoc.unesco.org/ark:/48223/pf0000381137',
    status: 'VERIFIED',
  },
  nistAiRmf2023: {
    cite: 'NIST AI RMF (2023)',
    apa: 'National Institute of Standards and Technology. (2023). Artificial intelligence risk management framework (AI RMF 1.0).',
    url: 'https://www.nist.gov/itl/ai-risk-management-framework',
    status: 'Course lesson',
  },
};
