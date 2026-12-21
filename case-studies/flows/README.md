---
title: Flows
kind: Case study
headline: A self-serve workflow automation engine for approvals and routing, so workflow changes stopped being services tickets.
marker: stopped being services tickets
permalink: /case-studies/flows/
tags: [Platform, Workflow automation]
impact: "Took about 60% of workflow-customization requests off the services team. Each one used to cost about 16 hours of hand-written code, so this frees thousands of services hours a year, and customers get working setups sooner."
kpis:
  - value: "~60%"
    label: fewer workflow-customization services tickets
    kind: Measured
  - value: "~16h"
    label: of hand-written stored-procedure work per request, before Flows
    kind: Baseline
  - value: "~60"
    label: customers, with Flows in every implementation
    kind: Adoption
skills: [Productize or customize decisions, Platform product strategy, Requirement discovery]
knowledge: [Workflow automation, Multi-tenant SaaS, Partner relationship management]
tools: []
---

## Every customer wanted its own workflow

Enterprise customers each run their partner programs differently, so almost every implementation needed its own workflow rules. Before Flows, each of those rules was a services request: someone wrote a stored procedure by hand, about 16 hours of work per request, and the customer waited for it.

That made workflow changes slow for customers and expensive for us, and the same kinds of rules were being written again and again for different customers.

## Build it once in the product

On every customer request I make the same call: does this belong in the product, so every customer gets it, or does it stay paid services work for one customer? Workflow rules were the clearest case for the product. The pattern repeated across customers, and the cost of hand-writing it kept growing.

I built Flows, a customer-facing workflow automation engine in the same class as Zapier, n8n and Salesforce Flow Builder. Customers set up their own approval and routing rules in it, as a standard part of the platform, and it is now part of every customer implementation.

## What changed

Workflow-customization tickets to services fell by about 60%. Work that used to take about 16 hours of hand-written stored-procedure code per request is handled in Flows instead, which frees thousands of services hours a year and gets customers to a working setup sooner.

## What I'd measure next

Time from a customer asking for a workflow change to it running, before and after Flows.
