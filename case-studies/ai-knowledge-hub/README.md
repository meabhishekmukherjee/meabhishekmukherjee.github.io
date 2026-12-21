---
title: AI Knowledge Hub
kind: Case study
headline: An internal AI assistant that answers from company knowledge, with retrieval checks and response evaluation built in from the start.
marker: built in from the start
permalink: /case-studies/ai-knowledge-hub/
tags: [AI, Internal tools]
impact: "Gave six functions one place to get answers from company knowledge, with retrieval checks, evaluation and access control they can trust."
kpis:
  - value: "6"
    label: internal functions using it, from Sales to Finance
    kind: Adoption
  - value: "5"
    label: safeguards designed in, from retrieval checks to access control
    kind: Built
skills: [AI product design, Response evaluation, Access governance]
knowledge: [Retrieval-augmented generation, Enterprise knowledge management]
tools: [Azure]
personas:
  - name: Sales or CSM
    role: Answers customer questions
    needs: The right answer from company knowledge, quickly, with where it came from.
  - name: Product or Engineering
    role: Looks up how things work
    needs: Answers grounded in our own documents, not the model's guesses.
  - name: Finance or Marketing
    role: Uses the same assistant
    needs: To see only what their role is allowed to see.
---

## One place to ask

Knowledge about our products, processes and customers was spread across teams. I defined and shipped the Enterprise AI Knowledge Hub, an assistant built on Azure that answers from company knowledge using retrieval-augmented generation.

<!-- personas -->

## Trust was the product

An internal AI assistant is only useful if people trust its answers, so the safeguards were in the first version, not added later. Retrieval is validated, so answers come from the right sources, and there is a fallback for questions the knowledge can't answer. Responses are scored against evaluation metrics. Access is governed by role, so people only see what they are allowed to. And feedback telemetry shows where answers fall short.

## What changed

Six functions use it today: Product, Engineering, Sales, Marketing, Finance and customer success.
