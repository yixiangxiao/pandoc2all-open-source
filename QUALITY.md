# Content release gate

No fixed character count is a quality criterion. A tool must offer its operation, relevant original sample, output verification and meaningful failure feedback. A scenario should differ by the user's actual task (format or preset, source example, verification and limitation), not only a keyword. An article must contain genuine localized body, a real publication date, maintainership, a reproducible example or verification procedure and credible reference links; do not invent credentials or a validation date.

- `assertEditorialAdmission` blocks publication when a registered article is missing evidence, a real translation or meaningful content structure. Do not register incomplete articles in the public article collection. Existing public URLs are preserved. A deliberate future index exclusion requires an explicit per-page review, an appropriate noindex directive, sitemap/hreflang/internal link consistency, and a check that the page remains useful for visitors. Do not use noindex as an advertising-policy workaround.
- `npm run verify:quality` runs after a static build and checks actual exported pages: classified URL set, live-form markup for the 90 preset routes (not just a call-to-action), visible article evidence and links, language alternates, internal link and anchor targets. Review new categories/URLs explicitly. The gate checks evidence presence; it does not judge search ranking or certify policy eligibility.
- `npx tsx scripts/check-quality-workflows.mts` runs the actual engines on synthetic data, including six-language format tasks, PDF recognition, editable tables, preserved leading zeroes and YAML from DOCX metadata. `npx tsx scripts/check-word-example.mts` verifies the reference outputs.
- The original fixtures contain no user content. Recreate the report sample via `python scripts/make-word-example.py`, then `python scripts/make-quality-fixtures.py` (Pillow used for synthetic drawings) and `npx tsx scripts/make-workflow-docx.mts` (the shipped Pandoc writer generates illustrated Word documents). Run the actual regression suite again after regeneration.
- Check mobile tools in a clean browser profile and keep downloads/clipboard operations local. Verify actual license links and CMP setup separately before displaying ads; neither this gate nor original sample files imply AdSense approval.

## Reproducing missing PDF pages

Run `npx tsx scripts/check-quality-workflows.mts`. The generated three-page `order-mixed.pdf` has selectable dispatch and receipt text around an image-only packing slip. In both extraction profiles the two text pages should survive, page 2 should be suggested for inspection and the exported Markdown should contain no extra page markers. A missing page may be intentionally blank. The check cannot identify a photographed region on a page that also contains extractable text. To check the missing content separately, run English OCR on `order-scan.png`, then compare the two rows individually (PAPER 3, PENS 7). A sum of 10 alone cannot detect swapped rows.

## Checking code screenshots

Run `npx tsx scripts/test-ocr-tables.mjs` for synthetic boxes, indentation, language tags, nested fences and theme normalization. For an end-to-end check, open the image converter, choose English, Code screenshot and Markdown, then load the Python example. Compare the downloaded block with the source below. The fixture uses a 495 × 183 dark canvas, 18 px Consolas and 27 px line spacing. Check the zero and the four- and eight-space indents separately.

```python
def total(items):
    count = 0
    for item in items:
        count += item
    return count
```

Edit a line in the source, check the preview and copy the block. The copy should contain only the code, while the downloaded Markdown keeps the language fence and edit. Repeat with a light theme and a second language. The highlighter does not validate or execute code. Treat whitespace as an estimate for a single monospaced pane. A screenshot cannot reliably distinguish tabs from spaces or recover leading indentation shared by every line.

## Editorial review

The build rejects duplicated prose paragraphs of 40 or more characters after whitespace normalization, missing localized evidence, incomplete topic lists and invalid or reversed publication dates. This is a duplication check, not a minimum article length. The export tests check article navigation and dates against the sitemap, check the practice files on guide and comparison pages, and verify the PDF, OCR, Word image and RAG exercises. Reading times use the article introduction and sections, with estimates of 400 CJK characters or 220 words per minute. No search or advertising eligibility is inferred from these checks.
