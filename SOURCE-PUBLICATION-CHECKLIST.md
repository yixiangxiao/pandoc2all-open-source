# Candidate release checklist
- [x] Review application and all directly shipped modules.
- [x] Parameterize site-specific ads and search-operation configuration in source form.
- [x] Obtain official versioned Pandoc source, COPYING and COPYRIGHT and verify WASM identity.
- [ ] Independently review any remaining third-party notice ambiguities (see third-party-source/notice-coverage.json).
- [x] Capture the upstream official release source/build recipes, 96 observed package-unit records, and 93 matching-version or pinned-source archives (all downloaded). Document unavailable original build plan and remaining exact dependency closure uncertainty. Keep the official tag and build recipes accessible.
- [x] Independent npm ci and static production build (320 static pages), 312 SEO-page checks, 97 conversion assertions including real WASM DOCX conversion. Archive verified against known original operator identifiers.
- [x] Complete representative browser UI checks: mobile 390px DOCX-to-Markdown, one image, six terms pages, working local corresponding-source download. Independent legal review remains unperformed.
- [ ] Confirm exact corresponding source and license for the actual version distributed to users. Source artifact must be accessible alongside the deployed binary, with appropriate GPL rights.
- [x] Owner authorized publication of both repositories. Publish the reviewed files only; verify the fixed public source tag archive and production /open-source/ link. Do not rely on hosting-generated postbuild files being collected.

## Maintenance for subsequent releases

- [ ] Confirm every shared code/content/asset/license/test change is synchronized to the public corresponding-source repository according to the dual-repository rule in README-SOURCE.md; inspect two worktrees, fetch safely, preserve unrelated changes, and verify both builds.
- [ ] For an explicitly approved release, create and verify a new immutable public source tag before updating the hosted source link. Existing release tags and old deployed source links must remain valid. Do not treat a local candidate build as a public release.
