# Contributing

When contributing to this repository, please first discuss the change you wish to make via issue,
email, or any other method with the owners of this repository before making a change.

Please note we have a code of conduct, please follow it in all your interactions with the project.

## Local Environment

- Use Node.js `26.15.0` from `.nvmrc`.
- Use the `pnpm` version and integrity declaration in `package.json` via
  Corepack; do not rewrite it with `corepack use`.
- Before opening a pull request, run:
  ```sh
  corepack pnpm install --frozen-lockfile
  corepack pnpm peers check
  corepack pnpm lint
  corepack pnpm typecheck
  corepack pnpm test:runInBand
  corepack pnpm build
  ```

Node 26 qualification and the associated delivery-tool update remain subject
to independent review, CI, and post-integration acceptance gates.

For local browser verification, follow the repository's
[fixture-backed QA guidance](../README.md#worktree-modes-and-fixture-backed-qa)
with blank provider and analytics variables. Do not use a real CMS or
credentials for synthetic QA. The single CI/CD workflow is push-only and
read-only on feature branches; its `main` run adds the dependent production
deploy and public-smoke jobs.

## Formatting and pre-push checks

Prettier is the shared formatting contract for JavaScript, JSX, TypeScript, TSX,
and Markdown. Its settings follow the shared WebStorm project style where the
tools have an equivalent option; Markdown prose wrapping is preserved to avoid
rewriting paragraphs unexpectedly.

Install the repository's tracked pre-push hook once per repository:

This updates the repository's shared Git configuration with
`core.hooksPath=.githooks`, so the setting is visible to linked worktrees in
this layout. It does not grant push, merge, release, or deployment authority.

```sh
corepack pnpm hooks:install
```

The hook runs the existing full ESLint command before a push. A whole-repository
Prettier check remains a separate explicit command while existing formatting
drift is migrated intentionally rather than mixed into unrelated changes:

```sh
corepack pnpm format
corepack pnpm exec prettier . --check
```

## Pull Request Process

1. Keep documentation in sync with runtime, package-manager, CI, and deployment changes.
2. Update the README.md with details of interface changes, environment variables, exposed ports, or useful operational notes.
3. Make sure GitHub Actions passes before merging, since production deployment is driven by the workflow.
4. Increase the version numbers in any example files and the README.md only when the change actually requires it. The versioning scheme we use is [SemVer](http://semver.org/).
5. Integrate only after the applicable pre-integration approval, review, and CI
   gates are satisfied.
6. After integration, complete the required post-integration verification before
   reporting the change complete.
7. Final assignment acceptance is separate from PR merge; complete the assignment
   only after the approved outcome and all required acceptance evidence are
   explicitly accepted.

## Code of Conduct

### Our Pledge

In the interest of fostering an open and welcoming environment, we as
contributors and maintainers pledge to making participation in our project and
our community a harassment-free experience for everyone, regardless of age, body
size, disability, ethnicity, gender identity and expression, level of experience,
nationality, personal appearance, race, religion, or sexual identity and
orientation.

### Our Standards

Examples of behavior that contributes to creating a positive environment
include:

- Using welcoming and inclusive language
- Being respectful of differing viewpoints and experiences
- Gracefully accepting constructive criticism
- Focusing on what is best for the community
- Showing empathy towards other community members

Examples of unacceptable behavior by participants include:

- The use of sexualized language or imagery and unwelcome sexual attention or
  advances
- Trolling, insulting/derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information, such as a physical or electronic
  address, without explicit permission
- Other conduct which could reasonably be considered inappropriate in a
  professional setting

### Our Responsibilities

Project maintainers are responsible for clarifying the standards of acceptable
behavior and are expected to take appropriate and fair corrective action in
response to any instances of unacceptable behavior.

Project maintainers have the right and responsibility to remove, edit, or
reject comments, commits, code, wiki edits, issues, and other contributions
that are not aligned to this Code of Conduct, or to ban temporarily or
permanently any contributor for other behaviors that they deem inappropriate,
threatening, offensive, or harmful.

### Scope

This Code of Conduct applies both within project spaces and in public spaces
when an individual is representing the project or its community. Examples of
representing a project or community include using an official project e-mail
address, posting via an official social media account, or acting as an appointed
representative at an online or offline event. Representation of a project may be
further defined and clarified by project maintainers.

### Enforcement

Instances of abusive, harassing, or otherwise unacceptable behavior may be
reported by contacting the project team at [INSERT EMAIL ADDRESS]. All
complaints will be reviewed and investigated and will result in a response that
is deemed necessary and appropriate to the circumstances. The project team is
obligated to maintain confidentiality with regard to the reporter of an incident.
Further details of specific enforcement policies may be posted separately.

Project maintainers who do not follow or enforce the Code of Conduct in good
faith may face temporary or permanent repercussions as determined by other
members of the project's leadership.

### Attribution

This Code of Conduct is adapted from the [Contributor Covenant][homepage], version 1.4,
available at [http://contributor-covenant.org/version/1/4][version]

[homepage]: http://contributor-covenant.org
[version]: http://contributor-covenant.org/version/1/4/
