# Relationship experience Loop 2 SDD v0.7 — Events scope reduction and functional closeout

Status: Founder-authorized corrective amendment; contextual acceptance, integration, deployment, and release approval remain separately gated.

This amendment preserves the approved relationship/signup experience, A2 composition, Original 01 optical interaction, responsive ornament, localized halo, animated clouds, Partiful-first hierarchy, email disclosure, provider boundaries, and signup-footer-accessibility-remediation ownership.

## Events scope decision

The Events section returns to the verified `main` implementation at `4bced56a720f07edd4416a4cd396cac4c873a12f`, except for one approved empty-state copy change:

- Preserve `No upcoming events`.
- Preserve the existing `☝🏽` link and relative `/#sign-up` destination.
- Preserve existing event cards, filtering, loading, error behavior, markup, typography, spacing, and responsive behavior.
- Use `Sign up to get the latest.` as the only Events product difference.
- Remove the additional Partiful CTA, alternative relationship disclosure, and other relationship-experience-specific Events additions.

The separate primary relationship section remains unchanged, including `Discover what's next.`.

## Environment and evidence

The Founder-provided `.env.local` is present in the feature worktree and includes `WORDPRESS_API_URL`; values remain undisclosed. The existing `worktreeinit`, `branchoff`, and `reviewoff` helpers require no changes. Actual read-only WordPress retrieval must be verified through the ordinary local workflow and must remain distinct from synthetic fixture evidence.

## Verification and limits

Run the pinned lint, typecheck, Jest, production build, and existing production-mode Playwright gates. Verify actual event retrieval, genuine empty versus failure states, signup chunk loading, disclosure and invalid validation. Do not claim animated-background contrast conformance; that work remains deferred to the future redesign. Do not perform valid provider delivery, Partiful authentication/following, production mutation, merge, push, or deployment.

The independently reviewed browser-testing-foundation browser spec still contains an empty-state assertion for the removed Partiful link. The focused candidate check now verifies the restored `☝🏽` relative signup link; reconcile the stale Playwright expectation in the eventual combined candidate or separately authorized test revision. This assignment does not modify the browser-testing-foundation branch.
