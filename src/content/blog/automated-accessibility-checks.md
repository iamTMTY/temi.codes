---
title: 'Automated accessibility checks find about a third of the problem'
description: 'I built a WCAG scanner and the most useful thing I learned was where it stops being useful.'
date: 2026-08-21
tags: ['Accessibility', 'Tooling']
---

I built [A11y Auditor](/projects/a11y-auditor) because I was tired of running
axe in devtools and re-reading the same wall of JSON. It works. It is also the
project that taught me to distrust a green result, including my own.

## What a scanner can actually check

Automated tooling is very good at questions with a mechanical answer:

- Does this image have an `alt` attribute?
- Does this text meet the contrast ratio for its size and weight?
- Does this input have an associated label?
- Do the heading levels descend without skipping?

These are real failures and they are worth catching early. A scanner catches
them in seconds and never gets bored, which is more than I can say for myself
on a Friday afternoon.

## What it cannot check

The trouble is that the machine-checkable subset is a minority of the standard.
The usual estimate is around a third of WCAG success criteria, and my
experience building against axe-core matches that.

The rest needs a person:

- An image has alt text. Does the alt text describe the image, or does it say
  `chart.png`?
- Headings descend correctly. Do they describe the actual structure of the
  page?
- The contrast ratio passes. Is the thing still legible for someone with low
  vision at the size you shipped it?
- Focus order is programmatically valid. Does tabbing through the page make
  any sense?

Every one of those passes a scanner and fails a user.

## The part that misleads people

The dangerous output is the score. A number implies completeness, and a page
that scores well on the automated subset can still be genuinely difficult to
use. If a tool reports 96 out of 100 without saying what it did not look at,
the reasonable reader concludes the page is nearly perfect.

Two things help. The first is separating findings that need human judgment
from findings that are definite, rather than dropping the uncertain ones to
keep the number clean. The second is labelling best-practice rules as advice.
axe ships rules that are good ideas but are not WCAG requirements, and folding
those into a conformance figure inflates it in both directions.

## What I would tell someone shipping a scanner

Say what you did not check. A tool that reports "16 automated failures, and
these 9 things need a person to look at them" is more useful than one
reporting a bare score, even though it feels less finished.

I have not fully taken my own advice yet. The version deployed today still
lists repeated failures as separate findings, so one bad colour pair used
twenty times reads as twenty problems rather than one decision. That is the
next thing I am fixing.
