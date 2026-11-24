---
title: Overview
summary: A university wants facial recognition for attendance and security. Who gains, who pays, and what the law already says.
owner: unassigned
status: draft
---

## The situation

A Philippine university is considering cameras that recognise students' faces. The administration sees two uses: taking class attendance automatically, and helping campus security spot people who should not be on campus. A committee has to decide how such a system would work, or whether it should exist at all.

This is not a hypothetical worry. Schools in other countries have already tried it, and regulators and courts have already responded:

- In **Lockport, New York**, a school district installed a facial recognition system that scanned students against a "hot list"; a civil liberties group sued the state education department over its approval ([NYCLU, 2020](ref:nyclu2020)). New York later concluded that the risks in schools "may outweigh the benefits" ([NY ITS, 2023](ref:nyIts2023)) and banned facial recognition in schools ([Bond, Schoeneck & King, 2023](ref:nysed2023)).
- In **Skellefteå, Sweden**, a school used a camera to take attendance of 22 students for three weeks. The regulator fined the school board, finding the processing more intrusive than necessary and the students' consent invalid ([Swedish Authority for Privacy Protection, 2019](ref:swedishDpa2019)).
- In **Nice and Marseille, France**, the privacy regulator found face-scanning gates at two high schools neither necessary nor proportionate ([CNIL, 2019](ref:cnil2019)), and a court annulled the regional decision behind them ([Le Monde Informatique, 2020](ref:marseille2020)).
- At **UCLA**, the university dropped a campus facial recognition plan after the campus community objected ([Hatmaker, 2020](ref:ucla2020)).
- In **Australia**, the privacy commissioner found that a retailer breached privacy law with facial recognition, warning that being helpful or convenient does not make a technology justifiable ([OAIC, 2024](ref:oaic2024)). A tribunal later allowed that retailer limited use against serious crime, which shows how contested these judgments are.

## The Philippine setting

The **Data Privacy Act of 2012** requires that personal data be processed with transparency, for a legitimate purpose, and in proportion to that purpose: "adequate and not excessive", and kept "only for as long as necessary" ([RA 10173, 2012](ref:dpa2012)). The Act's list of sensitive personal information does not name biometrics directly, so the general principles carry most of the weight.

The **National Privacy Commission** has gone further for cameras. Its circular on CCTV treats facial recognition as video analytics, requires privacy impact assessments, requires encrypted footage, and asks whether the purpose could be met by less intrusive means ([NPC, 2024](ref:npcCctv2024)). Its earlier guidance names facial recognition as privacy-intrusive technology ([NPC, 2017](ref:npcPia2017)). If face data leaks, the university must notify the Commission within 72 hours ([NPC, 2016](ref:npcBreach2016)), and breaking into such a system is a crime under the Cybercrime Prevention Act ([RA 10175, 2012](ref:ra10175)).

Elsewhere the rules are stricter. In Europe, biometric data used to identify people is a special category that is prohibited by default ([GDPR, 2016](ref:gdprArt9)), and the EU AI Act bans emotion recognition in schools ([EU AI Act, 2024](ref:euAiAct2024)). We use these as benchmarks, not as Philippine law.

We could not find a publicly documented, institution-wide deployment of facial recognition attendance at a Philippine university, only student projects and prototypes. That makes this a decision a Philippine committee could plausibly face before there is local experience to learn from.

## How the technology works, and where it fails

There are two ways to recognise a face. **Verification (1:1)** checks whether a person is who they claim to be, for example a student holding up an ID at a gate. **Identification (1:N)** searches everyone a camera sees against a whole database. The second is far more powerful and far more intrusive.

Neither is equally accurate for everyone. The largest independent test found that false matches vary by factors of 10 to more than 100 across demographic groups, and are higher for women, the elderly and children ([Grother et al., 2019](ref:nist8280)). An earlier study of commercial gender classifiers found error rates up to 34.7% for darker-skinned women and under 1% for lighter-skinned men ([Buolamwini & Gebru, 2018](ref:buolamwini2018)); that study measured classification rather than identification, but it shows how unevenly these systems can perform. Face coverings matter too: masks pushed error rates of the best algorithms to between 5% and 50% ([NIST, 2020](ref:nist8311)).

The systems can also be attacked or leaked. In a NIST test, no presentation-attack detector caught every kind of spoof ([NIST, 2023](ref:nist8491)). Large biometric databases have leaked ([O'Neill, 2019](ref:biostar2019)), and a facial recognition company's entire client list was stolen ([Bonifacic, 2020](ref:clearview2020)). Unlike a password, a face cannot be changed after a breach.

## Who is affected

| Stakeholder | What they want | What they risk |
|---|---|---|
| Students | Fair attendance records, a safe campus, freedom to move without being tracked | Wrong absences and false security flags; a permanent record of where they were |
| Students who cover their faces or have facial differences | Equal treatment | Being misrecognised more often, or singled out by an alternative process |
| Minors and their parents | Safety and protection of children's data | Children's faces change, which raises error rates ([NY ITS, 2023](ref:nyIts2023)) |
| Faculty | Less time on roll calls | Disputes over automated records they did not make |
| Campus security | Faster identification of threats | False alarms and misplaced confidence |
| IT office and Data Protection Officer | A system they can secure and defend | Responsibility for a breach of irreplaceable data |
| University administration | Efficiency and safety at a reasonable cost | Legal exposure, cost, and loss of trust |
| The vendor | A contract | Reputation if the system fails or leaks |
| National Privacy Commission | Compliance with the Data Privacy Act | Precedent for other schools |
| The campus community | An open, trusting academic environment | A chilling effect on how people behave and speak ([Penney, 2016](ref:penney2016)) |

## The question this site asks

How can technological decisions be modeled to show their consequences for equity, governance and sustainability? Here, that means: **if a university uses facial recognition, which design choices change who bears the costs, and by how much?**

The [simulator](/simulator/) lets you make the committee's seven decisions and watch six indicators respond. [How the model works](/model/) lists every rule with its evidence and limits, and [Ethics](/ethics/) explains the main trade-offs through the course's four ethical lenses.
