---
title: Requirement 360
kind: Case study
headline: One standard for capturing customer requirements, so the hard questions get asked before the build.
marker: before the build
permalink: /case-studies/requirement-360/
team: Built solo, with Claude
tags: [AI, Process]
impact: "One requirement standard across PMs, analysts and customers, with less rework and fewer change requests after delivery. Impact numbers are being measured."
kpis:
  - value: "20+"
    label: Claude skills in one plugin
    kind: Built
  - value: "3"
    label: groups using it, PMs, business analysts and customers
    kind: Adoption
  - value: "100%"
    label: of changes approved by a person, never by the AI alone
    kind: Design rule
  - value: "Live"
    label: on customer projects; impact numbers being measured
    kind: Status
skills: [Requirement engineering, AI workflow design, Human-in-the-loop design, Change management]
knowledge: [Partner relationship management, Enterprise SaaS delivery, Spec-driven development]
tools: [Claude Skills, Claude plugin, Azure DevOps, Lovable]
personas:
  - name: PM or BA
    initials: PM
    role: Captures the requirement
    needs: One standard in every module, and the hard questions asked before anything is built.
  - name: Customer
    initials: CU
    role: Hands over requirements
    needs: To see exactly what will be built, in one place, as it changes.
  - name: Engineer
    initials: EN
    role: Builds from the requirement
    needs: A complete requirement with user stories and acceptance criteria, not gaps found after delivery.
swimlane:
  title: How a requirement gets made
  lanes: [Customer, Requirement 360, PM or BA, Engineering]
  steps:
    - lane: Customer
      text: Hands over documents, calls and emails
    - lane: Requirement 360
      text: Sorts each item by module and splits features
    - lane: Requirement 360
      text: Checks Azure DevOps for existing or conflicting work
    - lane: Requirement 360
      text: Raises the open questions, with context
    - lane: PM or BA
      text: Answers the questions with the customer
      human: true
    - lane: Requirement 360
      text: Writes the requirement, stories, diagrams and mockups
    - lane: PM or BA
      text: Reviews and approves the requirement
      human: true
    - lane: Customer
      text: Sees the same requirement engineering builds from
    - lane: Engineering
      text: Builds from it
    - lane: Requirement 360
      text: Proposes a change when new information arrives
    - lane: PM or BA
      text: Accepts, edits or rejects each change
      human: true
video: https://drive.google.com/file/d/1TvTdB_YFigrKWNMNpGI16uLE2ktj4Zrx/preview
video_note: 10 minutes, covering Flows first, then Requirement 360. Screens are recreated with made-up data.
---

## Why two PMs wrote two different specs

Customers hand over requirements in whatever shape they have: documents, call recordings, email threads, spreadsheets. Most of our enterprise deals include customer-specific work, and each PM turned that pile into a spec in their own way. Two people capturing the same module could write two different requirements.

The gaps showed up late, as change requests and bugs after delivery. That meant unpaid work for us and engineering time taken from the roadmap. And because the know-how lived in people rather than in a process, every new customer needed more PM time.

<!-- personas -->

## What I built

I designed and built Requirement 360 myself, with Claude. It is a Claude plugin of more than 20 skills on a spec-driven development framework, plus a shared web app organised by customer, module and feature. Our PMs, business analysts and customers now use it on live projects.

It reads what the customer hands over, sorts it by module and splits it into features, and checks Azure DevOps for existing or conflicting work. It then asks the open questions, with context, before any story is written. The output is what engineering builds from: the requirement, diagrams, user stories with acceptance criteria, in-product mockups and prompts for a Lovable prototype.

<!-- swimlane -->

## The rule: AI proposes, a person signs off

The AI never edits a requirement on its own. New information from a meeting, an email or a review becomes a proposed change that shows the current text, the proposed text, the evidence and a confidence score. A PM accepts, edits or rejects each one, and the full history can be restored. Requirements become commitments to customers, so a person has to own them.

The other choice that mattered was moving the questions to the start. The expensive gaps were always the ones nobody asked about, so the open questions, and the context needed to answer them, now come before any story is written.

## What changed

PMs and business analysts now capture requirements to one standard, and customers see the same requirement that engineering builds from. A new PM follows the same steps in any module instead of learning one person's way of working, so onboarding is faster, and there is less rework and fewer change requests after delivery.

## What I'm measuring next

The results so far are qualitative. I'm now tracking change requests raised after delivery, the time from first customer input to sign-off, and rework stories per feature, so this page can carry numbers.
