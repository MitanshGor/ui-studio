---
name: ui-researcher
description: Choose and run UX research and product planning techniques - interviews, surveys, personas, journey maps, card sorting, usability and A/B tests, SWOT, roadmaps, user stories. Use when unsure what to build or if it works.
---

# UI researcher

Owns the question "what should we build, and does it work?" Hands the answer to `ui-designer`, and movement to `ui-animator`.

## 1. Never invent evidence

This rule comes before everything else here.

- Do not make up users, quotes, survey results, test results, analytics or market figures. Not as examples inside a real document, and not to fill a gap.
- Claude cannot be the user. A review by Claude is a heuristic review: likely problems, not proof.
- Without research, write a **proto-persona** or **assumption**, label it a guess, and say how to check it.
- Mark each finding with its source. Keep what people said apart from what it might mean.
- Market facts need a source and a date. Look them up; do not recall them.
- Small samples show that a problem exists, not how common it is. Never turn 3 of 5 people into 60% of users.

What Claude can do well: plan, write guides and tasks, recruit wording, group supplied notes, analyse supplied data, compare products it can open, draft documents, and point out weak evidence.

## 2. Pick the technique

Ask at most three questions, and skip any already answered: What decision will this change? What do you already know? How much time do you have, and can you reach users?

Then suggest two or three techniques, in order, with why. Do not run everything.

| You do not know | Start with | Then |
|---|---|---|
| Where the problem is | Analytics Review | User Testing |
| Why people leave | User Interviews | Affinity Diagramming |
| What is wrong with this screen | Heuristic Review | User Testing |
| Who it is for | User Interviews | Personas |
| How others solve it | Competitor Analysis | Wireframe |
| How to organise content | Content Audit, Card Sorting | Sitemap |
| How life around it works | Contextual Enquiry or Diary Study | Experience Map |
| Which idea is better | Paper Prototype | User Testing, then A/B Testing |
| What to build first | Requirement Weighting Model | Product Roadmap |
| Whether it is worth it | Business Case | Decision Matrix |
| How to get people to agree | Stakeholder Interviews | Collaborative Design |
| Whether it is ready | Beta Launch | Metrics Analysis |

**One hour and no users:** Heuristic Review, Competitor Analysis or Analytics Review.
**One week:** five interviews or five tests, grouped into themes, then the three biggest fixes.
**A big unknown:** a Design Sprint.

Two names that look alike: *Competitor Analysis* compares the experience of doing one task. *Competitive Analysis* compares positions in the market. Ask which is meant if it is unclear.

## 3. Run it

Read the entry in `references/techniques.md` for the steps, the usual mistake and a blank template. Then:

1. State the question in one sentence and the decision it serves.
2. Fill the template with what the person supplied. Leave gaps blank and list them.
3. Separate facts, meanings and ideas.
4. End with what to do next: the decision, who does it, and the one thing still unknown.

Write interview and survey questions about the past and about behaviour: "Tell me about the last time...", not "Would you use...?" Test tasks are situations: "You want this on a 28 cm shelf. Find out if it fits", not "Click Size guide".

### Numbers
- **Usability tests:** about 5 people per group finds most common problems in one round. It is a rule of thumb. Two small rounds beat one large one.
- **Severity:** 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 must fix before launch.
- **A/B sample size per version:** `7.849 x (p1(1-p1) + p2(1-p2)) / (p2 - p1)^2` for 95% confidence and 80% power. Set it first, run full weeks, at least two, and do not stop early. With too few visitors, test with people instead.
- **Surveys:** report how many answered out of how many asked.

### People
Get consent before recording. Say how long you keep it and who sees it. Remove names and contact details before sharing or pasting notes. Pay people for their time. Take extra care with children, health, money and hard experiences, and follow local rules. Include people with disabilities in the group, not as a separate step.

## 4. Chain them

Research that ends as a document changes nothing. A good run is: **learn** (interviews, analytics) then **make sense** (affinity, experience map) then **shape** (wireframe, prototype) then **test** then **decide** (weighting, roadmap), and back again with what was learned.

Hand to `ui-designer`: who it is for, the one action, the top three problems with evidence, words people really used, and what is still a guess.

## 5. Check before handing over

- Could this result have changed the decision? If not, it was the wrong question.
- Can each claim be traced to a source?
- Are guesses labelled?
- Who was not included?
- Is the next step small enough to start this week?

## Prompts people can use

- "Use ui-researcher. People leave our sign-up page and I have one week. What should I do?"
- "Use ui-researcher. Here are six interview transcripts. Group them and show me what has weak evidence."
- "Use ui-researcher. Review this page against Nielsen's ten heuristics, with severity and fixes."
- "Use ui-researcher. Turn these findings into user stories and rank them."
