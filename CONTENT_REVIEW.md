# Website copy review

Approved strings are now embodied in assets/content.json. Named approval JSON files
below are local staging artifacts in output/rebuild-research/, not runtime inputs.
This report governs website copy; project execution and benchmark reproduction were
outside the evidence review. New public text requires a fresh independent review.

Reviewed: 2026-09-07. Reviewer: independent copy-review agent.

## Scope and decision

Approved global bilingual copy is stored in `approved-copy.json`. The default language is Chinese; English is an alternative locale, not a second paragraph printed alongside every Chinese paragraph. Names of technologies remain in their standard spelling.

This approval covers the strings at their stated placements only. It does not approve arbitrary GitHub descriptions, automatically extracted README text, image descriptions that have not been visually checked, or new biographical claims. Project copy will be reviewed independently after repository evidence arrives.

## Source review

| Existing source | Decision | Reason |
| --- | --- | --- |
| `index.html`: Chang Xu | Approve | The existing site consistently uses this name. No Chinese legal name was supplied. |
| `index.html`: systems, hardware-software collaboration, tools, applied AI | Approve as a field of work | These fields appear in the existing introduction and are supported by the listed project subjects. Avoid converting them into a seniority claim. |
| `index.html`: software/hardware systems engineer | Revise to a discipline label | The page does not supply an employment title or employer. A neutral subject label preserves the focus without inventing employment status. |
| `index.html`: University of Cambridge MPhil Data Intensive Science | Approve a neutral program label only | Preserve the existing information, as requested. Neither completion nor current enrollment is established. Do not add student, candidate, graduate, admission, dates, grades, or awards. |
| `index.html`: Verilog, VHDL, Vivado, C++, Python, Qt, RAG, Agent | Approve as unranked technology labels | These are already stated. No proficiency score, years of experience, or expert label is supported. |
| `index.html`: portrait | Approve `Chang Xu 的照片` / `Photograph of Chang Xu` | The existing page identifies this image as the owner's photograph. Do not infer a venue or date. |
| `index.html`: email, GitHub, WeChat | Approve exact existing values | Retain the identifiers. The WeChat string is not evidence of a telephone number. |
| `assets/photos/manifest.json`: Photo 01... | Reject as final descriptive titles | Numbers are duplicated and filenames contain no reliable content or location information. Descriptions require visual inspection. |
| `script.js`: fallback stars and dates | Reject as current facts | A request failure cannot establish zero stars or today's update date. Use a real snapshot with its actual date. |
| `script.js`: arbitrary remote description and README | Reject automatic inclusion | User explicitly requires review before insertion. Remote content can remain accessible through the GitHub link. |
| `DESIGN_REVIEW.md`: reliable results, personal contribution and technical outcomes | Require new evidence before prose | A design proposal is not proof that the owner performed every described role or that every advertised result was measured. |

## Placement rules

- The hero may use the name, discipline, short introduction, existing neutral Cambridge label, and direct links. Avoid repeating the same statement three times.
- The about text can mention project subjects. It must not imply that a prototype is commercially deployed or that a course project is employment.
- Project titles can shorten repository slugs once approved. A readable name is not authority to invent a product brand or imply ownership of an upstream project.
- Every featured project must use the approved summary and supported feature list. When evidence is only the repository author's assertion, omit performance numbers unless the page clearly attributes and scopes them.
- Photography headings can be plain `摄影` / `Photography`. Do not add fictional memories, place names, shooting dates, or claims of professional work.
- Contact copy can invite relevant conversation. It must not claim availability, relocation, hiring status, current location, or a response-time promise.
- Navigation, buttons, labels, state copy, accessible names, and tooltips are all copy. Use the whitelist or submit new strings for review before inserting them.
- Do not add marketing phrases about this site's restraint, craftsmanship, polish, layout, or visual design. The page should demonstrate those properties.
- The JSON includes optional controls so implementation has reviewed wording available. Their presence is not a requirement to build extra features.

## Unapproved claims

Not approved: `Cambridge graduate`, `MPhil student`, `MPhil candidate`, Chinese equivalents, `senior engineer`, current employer/location, graduation or availability dates, awards, quantified speedups, active users, production deployment, professional photography, sole-authorship claims, and system reliability guarantees.

## Project review

All 18 README snapshots and the metadata in `github-evidence.json` were independently read. Exact approved bilingual titles, summaries, feature lists and context are in `approved-projects.json`. No project software was executed for this copy review. Stars must come from the timestamped metadata snapshot, not this copy file.

| Project | Decision about prior or candidate claims | Reason and approved scope |
| --- | --- | --- |
| Keysight Automation Studio | Approve / revise stack label | README supports the desktop workflow. Show Python/Qt/VISA instead of treating API primary-language HTML as its runtime stack. |
| CopyManga EPUB Downloader | Approve with unofficial identity | CLI, subscriptions, resumed downloads, merged/split EPUBs and validation are documented. No affiliation or invented reader UI. |
| ECG SQI Fusion | Revise | Use the current SQI/Conformer research description. Do not claim clinical validation, completed final submission or reproduced metric values. |
| MangaLoader + EPUB | Approve with upstream context | Linux/Pi workflow and Rust download core are documented; no measured hardware performance claim. |
| Endoscopic Image Acquisition | Revise / reject detailed features | Metadata supports the FPGA imaging subject, but README is empty. No latency or implementation-detail claim. |
| Multi-Game RL Agent | Revise / reject boast | Only project subject is supported. The word `greatest` and any claims of trained agents or game results are rejected. |
| UDP Image Receiver | Revise | Preserve documented receive/process/display functions. Omit 24,000 packets/s as an unscoped measured result and omit roadmap features. |
| OpenMP Cholesky | Approve current identity | C2_Coursework redirects to the new name. Tests, milestones and benchmark tooling are documented; no speedup or grade claim. |
| ERP Evidence Compiler | Approve with experimental status | Runtime structure is documented; it is not a production Odoo write gate. |
| Odoo Retrieval Lab | Revise | Keep provisional evaluation status; reject frozen gold, SOTA or completed human-review claims. |
| Pi Agent for Python | Approve with lineage | Explicitly unofficial and Tau-derived; no complete Pi parity or inferred package-publication claim. |
| Odoo ERP Agent Lab | Approve with experiment limits | Comparison infrastructure is documented; one task does not establish general superiority or a full benchmark. |
| Ragclaw | Revise | Keep local workbench and documented module organization; grounding evaluation is in progress. |
| OV6946 Imaging Pipeline | Revise | Preserve incomplete Ethernet export and top-level connections. The snapshot is not an asserted turnkey build. |
| Gemini Internal Service | Revise | Preserve unofficial Gemini-API derivation and upstream fragility; no official API or production-reliability claim. |
| cc-mini-kimi | Revise | README points to e10nMa2k/cc-mini. Do not imply original authorship or undocumented Kimi changes. |
| LangGraph Personal Agent | Revise | Intent parsing is rule-based, not LLM-driven. Preserve prototype scope. |
| OPviews | Revise title | README names it OPviews. Paperseed remains an uninterpreted class label; do not guess an object species or detection accuracy. |

## Media text

Existing text embedded in a faithful source screenshot may remain as source material. It must not be copied into website prose as a new verified claim. Keysight's offline state does not prove connection to laboratory hardware. ECG chart metrics need a caption saying they are repository results, not results reproduced during this rebuild. A screenshot title containing Simulation must not be recast as live hardware evidence.

Photography may have no visible title. The approved visual description should still serve as alt text and the accessible viewer label. Filenames and duplicate Photo 01-style counters must not become editorial titles.

The design agent individually viewed all 30 originals and recorded dimensions and bilingual visual descriptions in `photo-evidence.json`. The copy reviewer reviewed all descriptions against that evidence and independently viewed the six recommended home images. The final `approved-photos.json` retains those descriptions and dimensions but leaves all visible titles empty. It does not infer locations, names, shooting dates, or personal relationships.

`approved-media-copy.json` covers five repository images with bilingual alt and source captions. The copy reviewer independently viewed the four bitmap images; the Pi terminal description was checked against the README and media agent evidence. Repository-provided charts must retain their source caption and cannot become claims of independently reproduced results.
