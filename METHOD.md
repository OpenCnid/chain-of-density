# Chain-of-Density Research Notes — Methodology

This collection recognizes the research that inspires our work. We do not store or
redistribute papers. Instead, each paper gets an original synthesis written in our own
words using **Chain of Density (CoD)** summarization, with a citation back to the source
at every level of the chain. The originals remain canonical; this collection is our
working ground truth for day-to-day reference.

## The method, and its own citation

Chain of Density is itself published research, so we cite it the same way we cite
everything else here:

> Griffin Adams, Alex Fabbri, Faisal Ladhak, Eric Lehman, Noémie Elhadad.
> *From Sparse to Dense: GPT-4 Summarization with Chain of Density Prompting.*
> New Frontiers in Summarization Workshop, 2023. arXiv:2309.04269.
> https://arxiv.org/abs/2309.04269 · https://aclanthology.org/2023.newsum-1.7/

The core move: write an entity-sparse summary first, then iteratively rewrite it,
fusing in 1–3 missing salient entities per round **without increasing length**.

**What their evaluation establishes.** Among five increasingly dense rewrites of one
article, readers preferred a middle one — modal step 2, median 3, expected 3.06 — and
the densest drew the fewest first-place votes (15.5%). Past the middle, added density
costs readability.

**What it does not establish, and we never claim it does.** That a dense summary beats
an ordinary one. No annotator in that study saw a chain-of-density summary beside a
vanilla-prompt summary; every comparison was between steps of one chain. The paper's own
wording is "roughly infer." Citing CoD for *denser summaries are better* cites a trial
nobody ran.

**Why three tiers, not five.** Median preferred step is 3, expected step is 3.06, and
marginal entity gain collapses right after it — +0.040, +0.020, +0.009, +0.009 per step,
so step 4 buys under a quarter of what step 2 buys. The paper ran five steps in order to
*find* the peak. We already know where it is. Ship T1–T3 and let the reader pick.

**On the low agreement.** Annotators barely agreed (Fleiss' κ = 0.112). The paper offers
two readings of that and chooses neither: density preference is personal, or the
summaries were near-indistinguishable. We assume the first — it is why we ship a chain
rather than one selected tier — and we mark it an assumption, because under the second
reading shipping three tiers buys nothing over shipping one.

## Adaptation for research papers

CoD was designed for news articles. Its prompt asks the first summary to reach ~80
words; the summaries it actually produced averaged 63.6 words, reported as 67–72 NLTK
tokens. Quote whichever figure you mean and say which — words and tokens are not the
same unit, and conflating them is how "~70 words" entered circulation as a spec.

Papers need four adjustments:

1. **Tier length is fixed per document, and the budget binds on both sides.** Declare a
   budget in the note's frontmatter and hold every tier inside ±5% of it. A **floor**
   is as load-bearing as a ceiling: a tier sitting well under budget has no compression
   pressure on it, and compression is the entire mechanism. One further clause — **the
   last tier must not be longer than the first**. In the source study steps 1 and 5 land
   at an identical 72 tokens, and endpoints that are not length-matched make a density
   claim across them unreadable. All three clauses are counted, never estimated:
   `node tools/tier-budget.mjs density-chain.md` (exit 0 clean, 1 breach; its
   `--negative-control` exits 3 when every planted condition is detected). Counting is the
   engine's job, not the author's — three readers counting one section by eye returned
   799, 803 and 844 words for the same bytes.
2. **Derive the budget; do not inherit one.** Pick it from the source and the audience
   and record the derivation beside it. Nothing in the paper licenses any particular
   number, and a figure copied from another note is a figure nobody chose. ~150 words
   is a common landing place for a paper, not a rule.
3. **"Entity" is broadened** to the units that matter in research: methods, models,
   datasets, benchmarks, metrics with exact values, ablations, limitations, and the
   authors' own framing of their contribution. One consequence to carry: the paper's
   entity counts are Spacy named-entity spans, so its 0.15 density target is not
   commensurable with this vocabulary and never travels into a note as a goal.
4. **Every entity enters the chain with a locator** — a pointer to where it lives in
   the source (§ section, Table N, Figure N). A claim without a locator doesn't go in.
   When the locator is a table cell, carry the **column name** with the value: the one
   error a locator-disciplined note still admits is a read-across into a neighbouring
   column, and naming the column makes that class of error unwritable.

For the full authoring pipeline — evidence extraction before densification, map/reduce
for long sources, audit-rubric candidate selection — see
[chain-of-density-synthesis-prompt.md](chain-of-density-synthesis-prompt.md).

## Authoring rules

- **Own words, always.** Original synthesis only. At most one short attributed quote
  per document (under 15 words, in quotation marks). Never copy figures, tables,
  or passages.
- **Exact numbers, located.** Quantitative claims use the source's exact values with a
  locator. Never round, never estimate, never fill in a number from memory.
- **Every tier carries the whole chain forward.** Each entity, citation, qualifier and
  disagreement present in tier *k* appears again in tier *k+1*: a deeper tier is the
  shallower one plus more, always. Where the budget leaves no room, the tier fuses fewer
  new entities and keeps everything it already holds. The source prompt states the same
  duty, and it is the first one a densifier releases, because releasing is the cheapest
  way to make room. Qualifiers are the usual casualty and the costliest: a tier saying a
  result is *shown graphically rather than numerically*, and a deeper tier stating that
  result flatly under the same locator, are two different claims rather than two
  densities of one. An item that does leave the chain takes its reason with it, recorded
  in the audit.
- **Pin the version.** Record the arXiv version (vN) or publication date you actually
  studied. Papers get revised; a note is only ground truth relative to a pinned version.
- **Commentary is quarantined.** Our appreciation and opinions live in *Our take*,
  clearly ours, never blended into the tiers.
- **Verification date.** Record when the note was last checked against the source.
  If the source has moved on (new version, errata, retraction), the note says so.

## Layout

Each paper gets its own repository, named after the paper it studies so the
research community can find it. Inside:

```
density-chain.md    the three-tier note
index.json          source pin + verification metadata
README.md           what the paper is and what our note is, in one screen
AGENTS.md           how AI agents consume and maintain the note
```

The methodology itself — this file and the synthesis prompt — lives canonically
in [chain-of-density](https://github.com/OpenCnid/chain-of-density) and is
linked from other paper repos, not copied into them.

This methodology is also packaged as a runnable Claude Code skill —
`.claude/skills/density-chain/` in this repo — so a paper repo can be produced
end to end by saying *"add a note for \<paper\>"*.

## Document template

Each `density-chain.md` follows this frame. Bracketed names are generation instructions, not
literal text; `...` slots repeat the pattern established around them.

```markdown
---
title: "{Exact_Paper_Title_As_Published}"
authors: "{Author_List_As_Published}"
venue: "{Venue_Or_Preprint_Server_With_Year}"
source: "{Canonical_Link_With_Pinned_Version}"
license: "{License_Stated_By_Source_Or_Unknown}"
date_summarized: {ISO_Date}
verified_against_source: {ISO_Date}
tier_budget_words: {Fixed_Word_Budget_Held_Within_Five_Percent_By_Every_Tier}
tier_budget_basis: {What_This_Number_Was_Derived_From_Never_Inherited}
tags: [{Topic_Tags}]
entity_ledger:
  - "{Entity} — T{Tier_Introduced} — {Locator}"
  - ...
---

# T1 — Sparse

{Fixed_Length_Overview_Of_Problem_Approach_And_Headline_Result_In_Our_Own_Words_With_Locators}

# T2

{Same_Length_Rewrite_Fusing_In_One_To_Three_New_Salient_Entities_Each_With_A_Locator_Carrying_Every_Entity_From_T1}

# T3 — Dense

{Same_Length_Maximally_Fused_Rewrite_Carrying_Every_Entity_From_T2_That_Stays_Readable_With_Every_Claim_Traceable}

# Key results

| Claim or metric | Exact value | Locator |
|---|---|---|
| {Result_As_Stated_By_Source} | {Exact_Value} | {Section_Table_Or_Figure} |
| ... | ... | ... |

# Our take

{Our_Commentary_And_Appreciation_Clearly_Ours_Never_Presented_As_The_Papers_Claims}

# Provenance

- Canonical source: {Link}
- Version studied: {Version_Identifier_And_Date}
- Revisions or errata noticed since: {Notes_Or_None}
```

## Ground-truth policy

The collection is our working ground truth: when our repos need a research fact, we
cite our note, and the note carries the locator back to the primary source. If a note
and its source ever disagree, **the source wins** and the note gets fixed. That
ordering is what makes it safe to treat the collection as ground truth at all.
