---
title: Ethics
summary: The five trade-offs the model makes visible, read through the four ethical lenses from the course.
owner: unassigned
status: draft
---

Facial recognition on campus is not a problem with one right answer. The course's four lenses (Consequences, Duties and Rights, Virtue and Character, and Justice and Fairness) often disagree, and the lesson is clear that frameworks do not give automatic answers ([Pugoy, 2026b](ref:topic2)). The model is built so that no setup wins on every indicator. Below are the five trade-offs it makes visible.

## Security against privacy

**The tension.** Scanning every face on campus against a watchlist covers more ground than checking students at a gate. It also turns everyone into a search subject, all the time.

- **Consequences.** More coverage may catch more intruders, but New York found that most school attackers were current students, whom a watchlist of outsiders would not catch ([NY ITS, 2023](ref:nyIts2023)). The expected security gain is smaller than it looks, and the privacy cost falls on everyone.
- **Duties and rights.** Students have a right not to be identified without need. The Data Privacy Act's proportionality principle asks whether the data is "adequate and not excessive" ([RA 10173, 2012](ref:dpa2012)).
- **Virtue.** Would a careful, honest institution watch its own students this closely?
- **Justice.** False matches are unevenly distributed across groups ([Grother et al., 2019](ref:nist8280)), so the burden of wrongful flags is not shared equally.

In the model: [watchlist](/model/#purpose-watchlist), [1:N identification](/model/#matching-one-to-many).

## Human oversight against privacy

**The tension.** Having a person review every flag protects students from automated mistakes. It also means more staff see students' faces and match results.

- **Consequences.** Review catches some errors, but people are imperfect checkers: trained passport officers accepted 14% of fraudulent photos ([White et al., 2014](ref:white2014)).
- **Duties and rights.** UNESCO's principle of human oversight, taught in Topic 5, says humans must be able to question and override AI decisions ([UNESCO, 2021](ref:unesco2021)). The ACM Code asks for an avenue for redress ([ACM, 2018](ref:acm2018)).
- **Justice.** Appeals matter most to the students the system misreads most often.
- **The cost to privacy.** More people with privileged access is a security and privacy risk in itself ([Pugoy, 2026d](ref:topic4)).

In the model: [every flag reviewed](/model/#review-all-appeal), and the interaction [crowd scanning makes human review matter more](/model/#I1).

## Accountability against data minimization

**The tension.** Deleting every record immediately is the most privacy-protective choice. It also leaves nothing to check when a student disputes an absence, and nothing to audit for bias.

- **Duties and rights.** Minimization is a duty ([Pugoy, 2026c](ref:topic3)), but so is giving people a way to contest decisions about them.
- **Consequences.** A defined retention period, such as one semester, supports appeals while still ending.

In the model: [delete after match](/model/#retention-delete), [one semester](/model/#retention-semester).

## Measuring fairness against collecting sensitive data

**The tension.** You cannot show that a system treats groups fairly without measuring its errors for each group, and that requires recording which group each person belongs to.

- **Justice.** An independent bias audit is the only way to find hidden error gaps.
- **Duties and rights.** Collecting demographic labels is itself a privacy intrusion that needs its own safeguards.
- **Virtue.** Testing in a staged pilot before full rollout is what a responsible developer does ([Pugoy, 2026f](ref:topic6)).

In the model: [assessment, pilot and bias audit](/model/#governance-audit).

## Privacy by design against sustainability

**The tension.** Keeping each student's face template on their own smart card means there is no central database to breach. It also means a new card for every student, with the cost and e-waste that brings ([ITU & UNITAR, 2024](ref:ewaste2024)).

- **Consequences.** Cloud processing avoids new cards but moves video and data to data centres whose electricity use is rising fast ([IEA, 2025](ref:iea2025)).
- **Justice.** For a public university, money spent on cards and servers is money not spent elsewhere.

In the model: [on-device templates](/model/#processing-on-device), [cloud vendor](/model/#processing-cloud).

## Consent is not a way out

It is tempting to solve all five trade-offs by asking students to sign a consent form. Regulators in Sweden and France and a court in Marseille all rejected that approach, because a student cannot freely refuse their own school ([Swedish Authority for Privacy Protection, 2019](ref:swedishDpa2019); [CNIL, 2019](ref:cnil2019)). In the model, a [consent form](/model/#participation-consent) improves governance slightly and does nothing for privacy, and consent collected for attendance cannot be stretched to [new purposes](/model/#I3).

## Legal is not the same as ethical

Several notes in the simulator mention laws, but none of them change the scores. Something can be legal in the Philippines and still be wrong, and laws change: in Australia, a tribunal partly reversed a privacy finding against a retailer's facial recognition ([OAIC, 2024](ref:oaic2024)). The course makes the same point from the start: technical capability alone does not decide what should be done ([Pugoy, 2026a](ref:topic1)).

## Professional responsibility

The people who would build and run this system have duties of their own. The ACM Code asks computing professionals to avoid harm, to be fair, to collect only the minimum personal information needed, and to take "extraordinary care" with the risks of machine learning systems ([ACM, 2018](ref:acm2018)). A developer asked to deploy a black-box system with no human review is facing exactly the accountability vacuum the course calls a policy vacuum ([Pugoy, 2026a](ref:topic1)); see [interaction I6](/model/#I6).

## Where the course concepts appear in the model

| Course topic | Where it shapes the model |
|---|---|
| Foundations (policy vacuum, legal is not ethical) | [I6](/model/#I6) accountability vacuum; legal notes that do not change scores |
| Ethical frameworks (four lenses, ACM Code) | This page; review and retention rules |
| Privacy, data and digital rights (DPA principles, monitoring checklist) | Purpose, participation, retention and matching rules |
| Cybersecurity (CIA triad, duty of care) | Cybersecurity indicator; [I4](/model/#I4) cloud and indefinite retention |
| AI ethics (UNESCO principles, human oversight, bias) | Human review rules; [I1](/model/#I1) |
| Software development (staged deployment, privacy by design) | [Audit option](/model/#governance-audit); [on-device templates](/model/#processing-on-device) |
| Equity, governance and sustainability (course central areas) | Three of the six indicators |
