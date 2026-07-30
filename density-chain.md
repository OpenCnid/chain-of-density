---
title: "From Sparse to Dense: GPT-4 Summarization with Chain of Density Prompting"
authors: "Griffin Adams, Alexander R. Fabbri, Faisal Ladhak, Eric Lehman, Noémie Elhadad"
venue: "New Frontiers in Summarization Workshop (NewSum), 2023"
source: "https://arxiv.org/abs/2309.04269 (pinned: arXiv:2309.04269v1, 2023-09-08)"
license: "arXiv.org perpetual non-exclusive license 1.0"
date_summarized: 2026-07-17
verified_against_source: 2026-07-29
tier_budget_words: 150
tier_budget_basis: "House default for a paper note. Not derived from the source: the study's own budget was ~80 words instructed / 63.6 realized, on news, and nothing in it fixes a budget for a research paper."
tier_count_basis: "Three, the study's median preferred step (3) and expected step (3.06). Inherited from its result rather than measured on this note; the ledger accumulates +4/+5/+5, which has not yet been checked for the concavity a binding budget should produce."
tags: [summarization, prompting, chain-of-density, evaluation, gpt-4]
entity_ledger:
  - "Chain of Density (CoD) prompting — T1 — Abstract, §2"
  - "GPT-4 as the summarizer — T1 — Abstract"
  - "fixed-length densification as the forcing function — T1 — §2, Fig. 2"
  - "informativeness–readability tradeoff — T1 — §4, §6"
  - "five steps, 1–3 entities per step, ~80-word first draft, never drop an entity — T2 — Fig. 2"
  - "missing-entity criteria (relevant, specific ≤5 words, novel, faithful, anywhere) — T2 — Fig. 2, §2"
  - "CNN/DailyMail test set, 100 random articles, 500 summaries — T2 — §2, §4"
  - "entity density 0.089→0.167; vanilla 0.122; human 0.151 — T2 — Tab. 1"
  - "abstractiveness ↑, fusion ↑, lead bias ↓, shown graphically only — T2 — §3, Fig. 3"
  - "human study: 4 author-annotators, mode 2 (30.8%), median 3, EV 3.06, 61% ≥3, κ 0.112 — T3 — §4, Tab. 2"
  - "GPT-4 five-dimension self-assessment; Overall column peaks step 4 (4.61) — T3 — Tab. 3"
  - "human–judge agreement weak: Pearson 0.311 Overall, 0.120 Quality — T3 — Tab. 4"
  - "no CoD-versus-vanilla preference trial was ever run — T3 — §2, §4"
  - "released data; scope limits (news only, GPT-4 only) — T3 — Abstract, §1, §7"
---

# T1 — Sparse

Chain of Density (CoD) is a prompting recipe that makes GPT-4 summaries denser on
purpose. Rather than ask for one summary, the prompt asks the model for a
deliberately entity-sparse first draft, then rewrites it several times, each pass
fusing in a few more salient facts while the length stays fixed [Abstract; §2].
Fixed length is the whole engine: because the budget never grows, every addition
has to force compression somewhere else, so the summaries get denser instead of
merely getting longer [§2, Fig. 2]. The authors ran the procedure over news
articles and asked readers which rewrite they actually preferred. The answer sat
in the middle of the chain — neither the sparsest draft nor the densest one [§4].
The paper's lasting contribution is naming the tradeoff that produces that
middle, informativeness against readability, and turning it into a dial you can
turn a chosen number of times [§4, §6].

# T2

Chain of Density prompts GPT-4 for an entity-sparse draft of a news article, then
four more rewrites — five steps — each fusing in one to three missing entities at
a held length; the prompt asks the first draft to reach about eighty words and
forbids ever dropping an entity already present [Fig. 2]. A missing entity is
relevant to the main story, specific in five words or fewer, novel, faithful, and
locatable anywhere in the article [Fig. 2; §2]. Across 100 randomly sampled
CNN/DailyMail test articles the procedure yields 500 summaries whose entity
density climbs 0.089 → 0.167 per token, crossing a vanilla GPT-4 prompt (0.122)
and human references (0.151) [§2, §4; Tab. 1]. Fixed length is the engine, and its
byproducts follow: abstractiveness and fusion rise while lead bias falls, trends
the paper plots rather than tabulates [§3, Fig. 3]. Readers still preferred the
middle, informativeness against readability [§4, §6].

# T3 — Dense

Chain of Density runs five fixed-length GPT-4 rewrites of a news summary, each
fusing one to three missing entities — relevant, specific (≤5 words), novel,
faithful, anywhere — and never dropping what it holds [Fig. 2; §2]. Over 100
CNN/DailyMail articles (500 summaries) density rises 0.089 → 0.167, passing
vanilla (0.122) and human (0.151); abstractiveness and fusion climb, lead bias
falls, plotted not tabulated [§2, §4; Tab. 1; §3, Fig. 3]. Four annotators — the
first four authors — put mode at two (30.8%), median three, expected 3.06, 61% at
step ≥3, barely agreeing (κ = 0.112) [§4; Tab. 2]. GPT-4's `Overall` peaks at
step four (4.61) but tracks them weakly (Pearson 0.311; Quality 0.120) [Tab. 3;
Tab. 4]. No trial set CoD against vanilla: the engine is established and the
informativeness–readability tradeoff named, the comparison not [§2, §4, §6]. 500
summaries released; limits news only, GPT-4 only [Abstract; §1; §7].

# Key results

| Claim or metric | Exact value | Locator |
|---|---|---|
| Densification procedure | 5 steps; 1–3 entities per step | §1, Fig. 2 |
| Length instruction | first draft "~80 words"; "use the exact same number of words for each summary" | Fig. 2 |
| Realized length | 67 → 72 NLTK tokens across steps (63.6 words mean, measured on the released data) | Tab. 1 |
| Vanilla baseline prompt | "Write a VERY short summary of the Article. Do not exceed 70 words." | §2 |
| Corpus | 100 randomly sampled CNN/DailyMail test articles; 500 summaries | §2, §4 |
| Entity density, steps 1→5 | 0.089 → 0.129 → 0.148 → 0.158 → 0.167 entities/token | Tab. 1 |
| Entity density, vanilla GPT-4 | 0.122 entities/token | Tab. 1 |
| Entity density, human references | 0.151 entities/token | Tab. 1 |
| Human-preferred step | mode 2 (30.8%); median 3; expected 3.06 | Tab. 2 |
| First-place votes at step ≥ 3 | 61% | §4 |
| Inter-annotator agreement | Fleiss' κ = 0.112 (4 annotators: the first four authors) | §4 |
| GPT-4 self-score peak, `Overall` column | step 4, at 4.61 / 5 | Tab. 3, col. `Overall` |
| GPT-4 self-score peak, `GPT-4 Eval Average` column | step 2, at 4.78 / 5 | Tab. 3, col. `GPT-4 Eval Average` |
| Human ↔ GPT-4 correlation | Pearson 0.311 (Overall), 0.245, 0.215, 0.178, 0.120 (Quality) | Tab. 4 |
| CoD versus vanilla, head-to-head | never run; no annotator saw both | §2, §4 |
| Released data | 500 annotated + 5,000 unannotated summaries (HuggingFace) | Abstract; §1 |
| Stated limitations | single domain (news); closed-weight model; low summary-level agreement | §7 |

# Our take

This is the paper our whole note format comes from, and it shaped this repo end
to end — which is exactly why it earned a hard re-reading rather than a fond one.

Three of its findings became three of our rules, and one of those rules was
wrong. The preference for mid-chain density is why we keep more than one tier;
but we long shipped *five*, citing a study whose own median preferred step is
three. Five was never a finding — it is the number of steps the authors ran in
order to *find* the peak. We now ship three, which at least follows their result
instead of their search range. It is still an inheritance, and the frontmatter
says so: their peak was measured at ~70 tokens on news with named entities, and
nothing establishes it transfers to 150 words of prose about a paper.

The fixed-length constraint — the unglamorous mechanical trick at the core —
turned out to be the whole engine, and the part most easily lost. A budget with a
ceiling and no floor is satisfiable by a tier that never approaches it, and a
tier that never approaches its budget was never compressed. We now hold ±5% and
require the last tier not to exceed the first.

The low agreement (κ = 0.112) we read as density preference being personal. We
mark that as an assumption because the paper offers a second reading in the same
breath — the summaries may simply be near-indistinguishable — and under that one,
shipping a chain buys nothing over shipping one tier.

The correction we owe loudest: this paper is constantly cited for "denser
summaries are better," and it never tested that. Every comparison it ran was
between steps of one chain. We repeated that error in this very note's earlier
edition. Gratitude, specifically — and the reminder that a note is only worth its
locators.

# Provenance

- Canonical source: https://arxiv.org/abs/2309.04269
- Published version: https://aclanthology.org/2023.newsum-1.7/ (pp. 68–74, DOI
  10.18653/v1/2023.newsum-1.7)
- Version studied: arXiv:2309.04269v1 (submitted 2023-09-08; still the only
  version as of 2026-07-29)
- Released data: https://huggingface.co/datasets/griffin/chain_of_density
- Verified against source: 2026-07-29, via the ar5iv rendering of v1 for section
  and table numbering, with Figure 2's prompt read from the PDF (it is an
  embedded image and does not survive text extraction), and every Table 1/2/3
  figure re-derived independently from the released dataset.
- Re-tiered 2026-07-29 from five tiers to three, under the revised METHOD.md.
- Revisions or errata noticed since: none in the source. One erratum *within* v1:
  §4 reads "For 3 of the 4 annotators, CoD step 1 received the largest share of
  first-place votes … (28, 43, and 31.4%)", but those three values are Table 2's
  step **2** row, and step 1 is the smallest share for every annotator. The
  table and its caption ("the modal CoD step is 2") are correct; the sentence is
  not. This note follows the table.
