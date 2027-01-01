# Word to Markdown: open-source distribution

This directory is a maintained reviewed source distribution, initially based on the existing application's `ea780c8`. It has independent Git history. The application is offered under GPL-3.0-only when published; included third-party components retain their licenses. Read LICENSE, THIRD_PARTY_NOTICES.md and public/licenses/dependencies.json. This reviewed source distribution does not certify the legal status of a production deployment or historical versions.

## Build (Node.js 22, npm)

1. npm ci (the lockfile pins dependencies; the review used npm ci --prefer-offline --no-audit --no-fund --ignore-scripts).
2. Copy .env.example to .env.local only if needed. Set NEXT_PUBLIC_SITE_URL to a domain you control. Ads default disabled until valid configuration is supplied.
3. npm run build (or npm run build:webpack on Windows if Turbopack fails). The postbuild step packs the reviewed corresponding source and places it in out/source/ for local verification. Static hosting serves out/. The production license page uses a fixed public GitHub source tag so source access is independent of host-specific postbuild artifact collection.
4. npm run verify:seo, npm run verify:quality, npm run lint, npm run fixtures, and individual regression scripts in scripts/.
5. Verify out/open-source/index.html, locally generated out/source/pandoc2all-open-source.tar.gz and SHA-256. Before distributing, verify the live /open-source/ page links the exact published source tag and that its public archive is actually downloadable.

See QUALITY.md for content admission, local sample generation and release tests. The production build verifies the rendered SEO and quality gates.

The packer uses the explicit path list in SOURCE_SCOPE.json and refuses unreviewed new runtime files or recognizable private identifiers. For later releases, review any new runtime/build files, update that list and notices, re-run the scan and build; do not omit required covered source. A local audited archive is regenerated from current reviewed files after each npm build. Source package does not include its own generated archive. The production app points to the versioned public source tag https://github.com/yixiangxiao/pandoc2all-open-source/tree/source-2027-01-01-r4. Never move an existing release tag. For a later production change, publish a fresh corresponding-source snapshot/tag first, update the license page and verify the tag archive, then deploy the matching app.

## Site-specific settings

No actual operator .env, publisher ID, advertising slot IDs, search verification, IndexNow verification token, payment details, private credentials, or Git history are included. NEXT_PUBLIC variables are public when built into a browser app; do not put secrets in them. Ads are still implemented in the included full application code.

Set NEXT_PUBLIC_ADSENSE_CLIENT with your own publisher ID, configure the seven slot environment variables (or the default slot), and set NEXT_PUBLIC_ADS_ENABLED=true to enable ads. For an existing deployment, the build first uses NEXT_PUBLIC_ADSENSE_CLIENT, then falls back to the unique Google DIRECT publisher in its existing public/ads.txt. Multiple Google DIRECT accounts do not produce a default. Check the generated HTML against the intended publisher before deployment. The reusable source excludes ads.txt, and no advertising-enabled bootstrap is produced without configuration. Add your own public/ads.txt locally or during deployment from your own operator configuration. Google site verification is a public site-specific value set through NEXT_PUBLIC_GOOGLE_VERIFICATION. If using IndexNow, provide INDEXNOW_KEY privately when invoking the optional script and create the corresponding public verification file, never commit private operational values. No indexing or external submission is performed by the build.

Maintainers publishing an update to an already-deployed version must use the same reviewed runtime source and settings, and verify the matching source archive. Previously distributed versions may require their own corresponding source; this candidate does not retroactively prove that old binaries are covered.

## Third-party artifacts and build correspondence

Pandoc 3.10 public/pandoc.wasm was matched byte-for-byte against the official release ZIP, including its official ZIP checksum. The exact Pandoc release source archive (including cabal.project, WASM patches, Makefile and CI scripts), COPYING, COPYRIGHT and exact npm pandoc-wasm 1.1.0 JavaScript wrapper are in third-party-source/. The source bundle includes these materials. The corresponding source package also supplies 93 exact-version/pinned-source archives for the 96 GHC package-unit records positively identified in the official binary, including all six source-repository-package entries and release patches. See third-party-source/pandoc-linked-sources/README.md and inventory.json. The original binary build plan is not published with the upstream release; optimization may discard package identifiers. The precise complete dependency closure and independent Haskell/WASM compiler rebuild have not been independently established. The official release source and exact known package archives are supplied with this limitation.

The PDF inspector and PDF.js worker are the exact respective installed release artifacts (PDF.js line-ending normalization only). See the notice coverage and provenance files. License notices for optional platform packages not installed locally and externally downloaded CDN subcomponents require attention if the distribution method changes. Open-source licenses do not provide a blanket legal warranty on unrelated patents, font rights, or third-party materials. No HEVC usage was identified in this application.

Original OG images are included; the optional make-og script generates them using fonts installed locally under their own licenses. No proprietary font binaries are distributed by this package. Browser system fonts and externally loaded fonts are not embedded in the packaged source.

## Scope excluded

- The original private .git history and remotes, credentials, local .env files, node_modules, generated builds, local logs, private SEO analytics / disavow records, unrelated deployment and reporting notes.
- Operator-specific ads.txt and verification token files, redistributable app code still included.
- Older redundant root pandoc.wasm (not the browser's live public/pandoc.wasm), prior test binaries (synthetic fixture generator retained), and a non-runtime screenshot. The synthetic demo snapshot used by the public editor is included because the actual editor needs it.
- Output archives and generated build artifacts are not source inputs. The application source, runtime assets, user-visible text, styles, translations, conversions/editors, worker, build configurations, regression source scripts, and upstream materials needed for this distributed release are included.

No information from another project is included.


## Maintainer rule: keep the two repositories matched / 双仓一致维护规则

The hosted application and the public corresponding-source repository are maintained as a pair. Every change to shared runtime features, conversion engines and workers, UI, all language versions, website tool routes and substantive public content, dependencies and lockfiles, runtime assets, license notices, reviewed source scope, and synthetic regression tests must be synchronized to the corresponding source. Do not copy the entire private repository, Git history, private Search Console exports/SEO operations data, site-specific ads or verification identifiers, private environment files, credentials, or machine-local build caches. Keep public deployment configuration parameterized.

For every round, inspect both Git worktrees and remote branches first; protect unrelated local/user changes, fetch and safely integrate remote changes before publishing (no forced pushes). Review the changed-path diff against SOURCE_SCOPE.json, transfer only approved shared files, independently build/test both repositories, and verify the corresponding source archive and license notices. Include both repositories' branch/status and verification evidence in the handoff. Publishing, pushing, and tagging require the owner's explicit release approval. For a release, publish and verify the new immutable corresponding-source tag first, then configure the hosted application to reference that exact public tag and verify the deployed application and source link. Never deploy new runtime code while its public source link still refers only to the old release, and never reference an unpublished tag.

中文：每次共享功能、六语言、依赖、授权许可和合成回归同步双仓；主站独有运营资料、公有仓不应包含的配置与秘密一律不复制。先保护工作区并查远端，按差分同步、两仓独立构建验收；需要发布时先获得授权，固定并验证新公开源码标签，再部署引用它的主站版本。每轮报告两仓状态、测试、对应源码和发布情况。
