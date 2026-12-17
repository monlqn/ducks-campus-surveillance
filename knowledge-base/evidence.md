# Evidence bank: Campus facial recognition (IS 201 Final Project, group DUCKS)

Collected 2026-11-23. VERIFIED = primary source opened. (secondary) = confirmed via reputable secondary source. UNVERIFIED = do not use as a model rule without re-checking.

## Course requirements (from https://reinald-dp.github.io/is201/final-proj.html; the old `/final-project` address now returns 404)
- Interactive rule-based simulator website; 5+ decision variables (2+ options each); 5+ distinct indicators covering Equity, Governance, Sustainability + others; 4+ interactions (different variable pairs, justified).
- Apply at least two of: ethical frameworks & professional responsibility; privacy/data/digital rights; cybersecurity; AI; software development (must shape the model).
- Site must include: scenario overview + stakeholders; decision interface + dashboard; ethical explanations of trade-offs; model transparency (rules, assumptions, limitations, hypothetical values labeled); references (APA).
- 10–12 min YouTube video; every member appears and speaks. Due Dec 19, 2026 (course guide says Dec 12 — confirm with instructor).
- Grading: Ethical reasoning 30%, Model justification 30%, Functionality/usability 25%, Presentation 15%.
- AI policy: allowed if transparent and verified; document tools used, how, why.

## Course concepts to reuse (lessons Topics 1–6)
- T1: Moor's policy vacuum; "privacy in public"; ACM/IEEE codes; Ten Commandments of Computer Ethics.
- T2: Four lenses — Consequences, Duties & Rights, Virtue & Character, Justice & Fairness. "Legal is not the same as ethical."
- T3: DPA principles Transparency, Legitimate Purpose, Proportionality; data minimization; meaningful consent and power imbalance; monitoring checklist (Purpose, Necessity, Proportionality, Transparency, Access, Retention, Secondary use); profiling. Closest case: university LMS at-risk analytics.
- T4: CIA triad; duty of care; security by design; RA 10175 Cybercrime Prevention Act; incident response.
- T5: UNESCO 8 principles (Accountability, Human Oversight/"rubber-stamp problem", Literacy, Fairness, Transparency/Explainability, Privacy, Safety & Security, Sustainability); risks: bias, privacy, overreliance; NIST AI RMF 1.0.
- T6: Eight dimensions (quality, secure dev, privacy by design, inclusive design/dark patterns, testing & staged deployment, maintenance/sustainability, reuse, documentation); NIST SSDF SP 800-218; OWASP.
- Topics 7–9 (Equity; Governance & Responsible Innovation; Sustainability) not yet published as of 2026-11-23; still 404 on 2026-12-15.

## 1. Accuracy and bias
- False positives vary by 10x–100x+ across demographics; false negatives usually <3x. FP 2–5x higher for women; elevated for elderly and children. Fixed thresholds not tailored to cameras/conditions/demographics. Image quality reduces FN. 1:1 differentials usually also present in 1:N. For candidate lists "what matters then is the human response." — Grother, P., Ngan, M., & Hanaoka, K. (2019). *Face recognition vendor test (FRVT) Part 3: Demographic effects* (NISTIR 8280). NIST. https://doi.org/10.6028/NIST.IR.8280 — VERIFIED
- Passport officers accepted 14% of fraudulent photos. — White, D., Kemp, R. I., Jenkins, R., Matheson, M., & Burton, A. M. (2014). Passport officers' errors in face matching. *PLoS ONE, 9*(8), e103510. https://doi.org/10.1371/journal.pone.0103510 — VERIFIED
- Gender classification error up to 34.7% (darker-skinned females) vs 0.8% (lighter-skinned males). NOTE: classification, not identity matching. — Buolamwini, J., & Gebru, T. (2018). Gender shades. *PMLR, 81*, 77–91. https://proceedings.mlr.press/v81/buolamwini18a.html — VERIFIED
- Masks: best algorithms 5%–50% error masked vs ~0.3% unmasked. — Ngan, M., Grother, P., & Hanaoka, K. (2020). NISTIR 8311. https://www.nist.gov/news-events/news/2020/07/nist-launches-studies-masks-effect-face-recognition-software — VERIFIED (news release)

## 2. Schools and universities
- Skellefteå, Sweden: SEK 200,000 fine (2019) for 3-week FRT attendance trial, 22 students; breached GDPR Art. 5, 9, 35–36; consent invalid due to "clear imbalance"; attendance can be done less intrusively. — Swedish DPA (2019), DI-2019-2221. https://imy.se/en/about-us/arkiv/nyhetsarkiv/facial-recognition-in-school-renders-swedens-first-gdpr-fine — VERIFIED
- CNIL (29 Oct 2019): FRT gates at Nice/Marseille lycées "neither necessary nor proportionate"; badges are less intrusive. — https://cnil.fr/fr/node/918 — VERIFIED — **Not cited on the site** (dropped 2026-12-14).
- Marseille administrative tribunal annulled the PACA region's deliberation (2020): consent not free given authority relationship. — Le Monde Informatique (2020-03-03). https://www.lemondeinformatique.fr/actualites/lire-reconnaissance-faciale-la-justice-invalide-l-experience-marseillaise-et-nicoise-78311.html — VERIFIED (secondary) — **Not cited on the site** (dropped 2026-12-14).
- Lockport, NY: $1.4M AEGIS system; NYCLU suit (2020); "Hot List", 60-day retention, students as young as 5. — https://www.nyclu.org/press-release/nyclu-sues-new-york-state-education-department-over-approval-facial-recognition — VERIFIED
- NY ITS (2023): risks "may outweigh the benefits"; 70% of school shooters 1980–2019 were current students; 1:1 reduces privacy concerns, 1:N more error-prone; children's faces change; erodes anonymity and changes behaviour; compromised face data cannot be replaced. — New York State Office of Information Technology Services. (2023). *Use of biometric identifying technology in schools.* https://its.ny.gov/system/files/documents/2023/08/biometrics-report-final-2023.pdf — VERIFIED
- NYSED determination (27 Sep 2023) bans school purchase/use of FRT. — via https://www.bsk.com/news-events-videos/update-on-the-commissioner-of-education-rsquo-s-determination-of-the-use-of-biometric-technology-in-schools — VERIFIED (secondary)
- UCLA dropped campus FRT plan (2020): benefits "vastly outweighed by the concerns of the campus community." — Hatmaker, T. (2020). TechCrunch. https://techcrunch.com/2020/02/19/ucla-facial-recognition-tech — VERIFIED (secondary) — **Not cited on the site** (dropped 2026-12-14).
- Bunnings (OAIC, 2024) found breach; Administrative Review Tribunal later allowed limited use for serious retail crime but upheld notice/governance failures. — https://www.oaic.gov.au/news/media-centre/bunnings-breached-australians-privacy-with-facial-recognition-tool ; https://www.oaic.gov.au/news/media-centre/privacy-commissioner-statement-on-administrative-review-tribunals-bunnings-decision — VERIFIED — **Not cited on the site** (dropped 2026-12-14).
- No verified institutional FRT attendance rollout at a Philippine university (only theses/prototypes).

## 3. Philippine law
- RA 10173 (DPA 2012): Sec. 3(l) sensitive personal info does NOT explicitly name biometrics. Sec. 3(b) consent "freely given, specific, informed". Sec. 11 transparency, legitimate purpose, proportionality; "adequate and not excessive"; retain only as long as necessary. Sec. 20 security measures. Sec. 25(b) penalties 3–6 yrs, ₱500k–₱4M. — https://lawphil.net/statutes/repacts/ra2012/ra_10173_2012.html — VERIFIED
- NPC Circular 2024-02 (CCTV Systems, 9 Aug 2024): video analytics includes facial recognition; less-intrusive-means test; fairness (not discriminatory); PIAs required, esp. for video analytics; footage encrypted; retention not based on storage capacity. — https://privacy.gov.ph/wp-content/uploads/2024/08/NPC-Circular-No.-2024-02-CCTV-Systems.pdf — VERIFIED
- NPC Advisory 2017-03 (PIA): PIA for every processing system; flags biometrics/facial recognition as privacy-intrusive. — VERIFIED (NPC Data Privacy Toolkit 3rd ed.)
- NPC Circular 16-03: breach notification to NPC within 72 hours. — VERIFIED
- NPC Advisory 2017-01: DPO designation. — VERIFIED
- RA 10175 Cybercrime Prevention Act (course Topic 4). https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/50264 — **Not cited on the site** (dropped 2026-12-14).
- DICT Cloud First policy, as amended in 2020: covers "state universities and colleges" and pushes agencies to consider cloud first. — Mercurio, R. (2020, June 14). *DICT amends cloud-first policy.* The Philippine Star. https://www.philstar.com/business/2020/06/14/2020659/dict-amends-cloud-first-policy — VERIFIED (secondary). **We could not open the DICT circular itself**, so the model uses this only to say policy favours cloud, and makes no claim about where sensitive data must physically be stored. Upgrade to primary if the official circular text is found.

## 4. International governance
- EU AI Act (Reg. 2024/1689): Art. 5(1)(e) bans untargeted scraping incl. CCTV for FR databases; 5(1)(f) bans emotion recognition in education; Annex III(1) remote biometric ID high-risk but excludes 1:1 verification; Annex III(3) education uses high-risk. — https://artificialintelligenceact.eu/article/5/ — VERIFIED
- GDPR Art. 9 biometric data for unique identification is special category. — https://gdpr-info.eu/art-9-gdpr/ — VERIFIED — **Not cited on the site** (dropped 2026-12-14).
- Illinois BIPA: biometrics cannot be changed; destroy within 3 years of last interaction; written release; $1,000/$5,000 per violation. — VERIFIED
- ISO/IEC 30107-1:2023 presentation attack detection. — VERIFIED (secondary)

## 5. Security
- Suprema BioStar 2 (2019): ~27.8M records exposed, including the fingerprints of over 1 million people and facial-recognition data (the 1M figure counts fingerprints only). — O'Neill, P. H. (2019). MIT Technology Review. https://www.technologyreview.com/2019/08/14/133723/data-leak-exposes-unchangeable-biometric-data-of-over-1-million-people/ — VERIFIED (secondary)
- Clearview AI client list breach (2020). — VERIFIED (secondary). *No longer cited (18 Dec 2026): the stolen file was a client list, with no face data.*
- NIST PAD test: 82 algorithms, none caught all 9 attack types. — NISTIR 8491 (2023). https://doi.org/10.6028/NIST.IR.8491 — VERIFIED — **Not cited on the site** (dropped 2026-12-14).

## 6. Sustainability
- Data centres ~415 TWh in 2024 (~1.5% of global electricity), ~945 TWh projected by 2030. — IEA. (2025). *Energy and AI.* https://www.iea.org/reports/energy-and-ai/executive-summary — VERIFIED
- 62 Mt e-waste in 2022, 22.3% formally recycled; 82 Mt by 2030. — ITU & UNITAR. (2024). *Global E-waste Monitor 2024.* — VERIFIED
- Edge vs cloud energy for continuous video analytics: NO credible figure. Keep this rule qualitative and labeled hypothetical.

## 7. Social effects
- Wikipedia terrorism-article views fell ~20–30% after 2013 NSA revelations. — Penney, J. W. (2016). Chilling effects. *Berkeley Technology Law Journal, 31*(1), 117–182. — VERIFIED. *No longer cited (18 Dec 2026): online reading, not facial recognition on campus.*
- CDT (2023): 38% of teachers know a student contacted by law enforcement due to monitoring; 29% of LGBTQ+ students outed; 33% report FRT entry cameras. — Center for Democracy & Technology. (2023). *Off task.* https://cdt.org/wp-content/uploads/2023/09/091923-CDT-Off-Task-web.pdf — VERIFIED

## 8. Codes
- ACM Code (2018): 1.2 avoid harm; 1.4 fair, avenue for redress; 1.6 minimum data, defined retention; 2.5 risk evaluation, extra care for ML; 3.1 public good. — https://www.acm.org/code-of-ethics — VERIFIED
- UNESCO (2021). Recommendation on the Ethics of AI. https://unesdoc.unesco.org/ark:/48223/pf0000381137 — VERIFIED

## The model now (2026-12-15)
On 2026-12-14 `js/model.js` was rebuilt on the group's scoring matrix (team sheet, Matrix and Interaction Legend tabs); on 2026-12-15 every cell and all five interactions matched the sheet.
- **5 variables:** Consent (mandatory, opt-in), Coverage (campus-wide, entrances only, entrances + common areas), Data Retention (1 term, 1 academic year, perpetual), Human Review (manual, semi-automated, fully automated), Data Storage (cloud, on-premise).
- **8 indicators:** Equity & Social Justice; Technology Governance & Responsible Innovation; Financial & Operational Sustainability; Computing & Environmental Sustainability; Privacy & Digital Rights; Surveillance & Autonomy; Cybersecurity; Effectiveness.
- **5 interactions:** I1 Consent × Coverage; I2 Coverage × Human Review; I3 Data Retention × Data Storage; I4 Data Retention × Human Review; I5 Consent × Human Review.
- Removed in the rebuild: the opt-out option, and the Purpose, Governance & Oversight and matching variables.

## Implications for model rules
1. Do not claim the DPA lists biometrics as sensitive; anchor on NPC Circular 2024-02 and DPA Sec. 11 proportionality.
2. Consent in schools is weak because of the power imbalance (Sweden, CNIL, Marseille) → "consent-based" option should not score high on rights by itself. **Open, see below.**
3. 1:1 verification is lower risk than 1:N identification (NY ITS, AI Act Annex III). *No longer used: the matching variable was removed on 2026-12-14.*
4. Human review is not a reliable safety net (NIST 8280, White et al. 2014). The model now scores manual review +10 effectiveness (accuracy over speed) and keeps this caveat in its weight text: "reviewers still miss some errors".
5. Sustainability rules must be qualitative/hypothetical where no figure exists.

## Open questions for the group
- **Opt-in scores highest on rights, against implication 2.** Opt-in gets +15 privacy and +10 equity, governance and autonomy, the largest positive privacy score on any option. The model does show the `consent-imbalance` warning when opt-in is chosen (DPA Sec. 3(b); Swedish DPA "substantial imbalance"), and I1 cuts privacy when opt-in meets campus-wide cameras. Decide whether the score stays as is (and agree how to explain it) or comes down. Recorded 2026-12-15; scores unchanged.

## Citation checks (2026-11-24)
- Titles confirmed on the live pages: TechCrunch UCLA (Hatmaker), CNIL 29 Oct 2019, IMY "Facial recognition in school renders Sweden's first GDPR fine" (21 Aug 2019), Engadget Clearview (Bonifacic), NIST masks news release (27 Jul 2020), NYCLU Lockport press release (22 Jun 2020).
- NISTIR 8491: report PDF too large to open; cited via NIST news page https://www.nist.gov/node/1824606 instead.
- Illinois BIPA: ilga.gov refused connections; **not cited on the site**. Its irreversibility point is covered by NY ITS (2023).

## Pinpoint checks (2026-12-14)
Re-opened to cite exact provisions in the warnings.
- RA 10173: Sec. 3(b) consent "freely given, specific, informed indication of will"; Sec. 11(e) "retained only for as long as necessary for the fulfillment of the purposes for which the data was obtained"; Sec. 21 controller responsible for information "transferred to a third party for processing". — lawphil.net — VERIFIED
- NPC Circular 2024-02 (9 Aug 2024): Sec. 3(C) Proportionality and Data Minimization, purpose not fulfillable "by any other less intrusive means" (p. 3); Sec. 5(B) Deployment and operation, (3) footage "shall be encrypted" (p. 5), (4)(a) retention "shall not be determined based solely on the storage capacity" (p. 6). — VERIFIED
- Swedish DPA DI-2019-2221 (decision dated 20.08.2019): consent invalid, students "in a position of dependence which results in a substantial imbalance" (p. 4); attendance "can be carried out in other ways which involve less infringement of the students' integrity" (p. 8). The decision names no specific alternative; the school's prior method was a manual roll call of about ten minutes per lesson (p. 3). Breaches: Arts. 5, 9, 35, 36; fine SEK 200,000. — https://www.imy.se/globalassets/dokument/beslut/facial-recognition-used-to-monitor-the-attendance-of-students.pdf — VERIFIED
- UNESCO Recommendation (2021): para 36 "an AI system can never replace ultimate human responsibility and accountability"; para 38 decisions can be taken to a staff member "able to review and correct the decision". The phrase "human in the loop" does not appear; the site uses it as our own term. — unesco.org legal-affairs page — VERIFIED
- ACM Code (2018): principle 1.4 "Fairness requires that even careful decision processes provide some avenue for redress of grievances." — VERIFIED
- NPC Circular 16-03 (15 Dec 2016): Sec. 11 biometric data among "other information" that can require notification; Sec. 15 duty to notify "remains with the personal information controller even if the processing of information is outsourced"; Sec. 17 notify the Commission "within seventy-two (72) hours". Official PDF: https://privacy.gov.ph/wp-content/uploads/2016/12/sgd-npc-circular-16-03-personal-data-breach-management.pdf — VERIFIED
