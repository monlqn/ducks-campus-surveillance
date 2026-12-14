# Course concepts to use (IS 201 lessons, Topics 1–6)

Digest of https://reinald-dp.github.io/is201/topic1.html … topic6.html (read 2026-11-23). The simulator uses the course’s own vocabulary from these lessons. Topics 7–9 (Equity & Social Justice; Technology Governance & Responsible Innovation; Computing & Sustainability) were **not yet published**; checked again on 2026-12-15, `topic7.html`–`topic9.html` still return 404. Revisit if they appear.

Note: none of the lessons discuss facial recognition directly. FRT evidence comes from `evidence.md`.

The "In our model" lines list the rules in `js/model.js` whose `concepts` cite that topic, as of 2026-12-15 (after the group's matrix rebuild on 2026-12-14).

## Topic 1: Foundations of Computer Ethics
- Ethics vs morals vs law; **legal does not equal ethical**; ethical dilemma = two legitimate responsibilities in conflict.
- Perspectives: Maner (problems aggravated, transformed, or created by computers), Johnson (new forms of familiar problems), **Moor (policy vacuums, conceptual muddles, logical malleability)**, human-values view, Gotterbarn (professional ethics).
- "Privacy in public"; logical security; Computer Ethics Institute's Ten Commandments.
- Decision process: define the problem → identify alternatives → choose → implement → evaluate.
- **In our model:** Coverage: entrances only; entrances + common areas.

## Topic 2: Ethical Frameworks and Professional Responsibility
- **Four lenses:** Consequences (utilitarian), Duties and Rights (deontology), Virtue and Character, Justice and Fairness. Frameworks give no automatic answers and can disagree.
- "Can we build it?" vs "Should we?"
- ACM Code of Ethics (2018); ACM/IEEE-CS Software Engineering Code (Public is the top principle).
- **In our model:** rules name the lens they use. Consent: mandatory; Coverage: campus-wide; Human Review: manual, fully automated; I2 Errors at campus scale, with no one to check them.

## Topic 3: Privacy, Data, and Digital Rights
- Privacy as appropriate boundaries; data privacy vs data protection vs security.
- **Data Privacy Act (RA 10173): Transparency, Legitimate Purpose, Proportionality**; data subject rights; consent isn't the only lawful basis.
- Data minimization; meaningful consent under power imbalance; profiling; surveillance vs legitimate monitoring.
- **Monitoring checklist: Purpose, Necessity, Proportionality, Transparency, Access, Retention, Secondary use.**
- Closest case: university LMS analytics flagging at-risk students.
- **In our model:** Consent, Coverage and Data Retention (every option); Data Storage: cloud; I1, I4, I5; Privacy & Digital Rights and Surveillance & Autonomy indicators; the consent-imbalance warning on opt-in.

## Topic 4: Cybersecurity and Cyberethics
- **CIA triad** (Confidentiality, Integrity, Availability); **duty of care**; security by design; "security is not the only value" (necessary, proportionate, transparent, respectful); incident response.
- RA 10175 Cybercrime Prevention Act (illegal access, interception, data interference …).
- **In our model:** Data Storage (both options); Data Retention: 1 term, perpetual; I3 A vendor keeps faces forever; Cybersecurity indicator.

## Topic 5: AI Ethics
- Risks: hallucination, **bias & discrimination**, data privacy, **overreliance**.
- **UNESCO eight principles:** Responsibility & Accountability; **Human Oversight & Determination (the "rubber-stamp problem")**; Awareness & Literacy; Fairness & Non-Discrimination; Transparency & Explainability; Privacy & Data Protection; Safety & Security; Sustainability (environmental, social, economic, cultural).
- "AI assists. Humans remain accountable." Central question: who remains in control?
- NIST AI RMF 1.0 (2023).
- **In our model:** Human Review (every option); Consent: mandatory; Coverage: campus-wide, entrances only; I2, I4, I5; Technology Governance & Responsible Innovation indicator.

## Topic 6: Software Development Ethics
- Eight dimensions: quality & professional responsibility; secure development; **privacy by design**; inclusive design (avoid dark patterns); **testing & staged deployment with rollback**; maintenance & sustainability; reuse & IP; transparency & documentation.
- NIST SSDF (SP 800-218); OWASP Developer Guide.
- **In our model:** Consent: opt-in (a non-biometric alternative, inclusive design); Data Storage: on-premise; I3, I4.

## Key references from the lessons (APA)
- Association for Computing Machinery. (2018). *ACM code of ethics and professional conduct.* https://www.acm.org/code-of-ethics
- ACM & IEEE Computer Society. (1999). *Software engineering code of ethics and professional practice.* https://www.computer.org/education/code-of-ethics
- UNESCO. (2021). *Recommendation on the ethics of artificial intelligence.* https://unesdoc.unesco.org/ark:/48223/pf0000381137
- National Institute of Standards and Technology. (2023). *Artificial intelligence risk management framework (AI RMF 1.0).* https://www.nist.gov/itl/ai-risk-management-framework
- National Privacy Commission. (n.d.). *Data Privacy Act of 2012.* https://privacy.gov.ph/data-privacy-act/
- Republic of the Philippines. (2012). *Republic Act No. 10175: Cybercrime Prevention Act of 2012.* https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/50264
- Computer Ethics Institute. (n.d.). *Ten commandments of computer ethics.* https://computerethics.institute/publications/ten-commandments-of-computer-ethics/
- NIST. (2022). *Secure software development framework (SSDF) v1.1* (SP 800-218). https://csrc.nist.gov/pubs/sp/800/218/final
