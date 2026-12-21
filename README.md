# Cloud City

## Where all the code lives for the cloud city website

<!-- PROJECT SHIELDS -->
<!--
*** I'm using markdown "reference style" links for readability.
*** Reference links are enclosed in brackets [ ] instead of parentheses ( ).
*** See the bottom of this document for the declaration of the reference variables
*** for contributors-url, forks-url, etc. This is an optional, concise syntax you may use.
*** https://www.markdownguide.org/basic-syntax/#reference-style-links
-->

[//]: # '[![Contributors][contributors-shield]][contributors-url]'
[//]: # '[![Forks][forks-shield]][forks-url]'
[//]: # '[![Stargazers][stars-shield]][stars-url]'

[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]

[//]: # '[![LinkedIn][linkedin-shield]][linkedin-url]'

<!-- PROJECT LOGO -->

[//]: # '<br />'
[//]: # '<div align="center">'
[//]: # '  <a href="https://github.com/othneildrew/Best-README-Template">'
[//]: # '    <img src="images/logo.png" alt="Logo" width="80" height="80">'
[//]: # '  </a>'
[//]: #
[//]: # '<h3 align="center">Best-README-Template</h3>'
[//]: #
[//]: # '  <p align="center">'
[//]: # '    An awesome README template to jumpstart your projects!'
[//]: # '    <br />'
[//]: # '    <a href="https://github.com/othneildrew/Best-README-Template"><strong>Explore the docs »</strong></a>'
[//]: # '    <br />'
[//]: # '    <br />'
[//]: # '    <a href="https://github.com/othneildrew/Best-README-Template">View Demo</a>'
[//]: # '    ·'
[//]: # '    <a href="https://github.com/othneildrew/Best-README-Template/issues">Report Bug</a>'
[//]: # '    ·'
[//]: # '    <a href="https://github.com/othneildrew/Best-README-Template/issues">Request Feature</a>'
[//]: # '  </p>'
[//]: # '</div>'

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->

## About The Project

[//]: # '[![Product Name Screen Shot][product-screenshot]](https://example.com)'

Cloud City Festival is a dance music events production company to offer spaces for people to gather without alcohol
influencing the environment.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

- [![React][React.js]][React-url]
- [![Next.js][Next.js]][Next-url]
- [![TailwindCSS][TailwindCSS]][Tailwind-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->

## Getting Started

Fork &/or clone this repo get a local copy. To get up and running, follow these simple example steps:

### Prerequisites

This candidate uses Node.js `26.15.0` from `.nvmrc` with the repository-pinned
`pnpm` package manager via Corepack. Node.js 26 qualification remains subject
to the documented review, CI, and post-integration gates.

Hosted CI uses the explicit `ubuntu-26.04` release label for verification,
deployment, and public smoke. This selects the Ubuntu OS release but does not
pin GitHub's provider-managed image revision; separate jobs can still receive
different image revisions. GitHub Actions runtimes remain action-specific: the
project uses Node.js `26.15.0`, while the coordinated artifact-upload action
uses its supported Node.js 24 runtime.

- Node.js `26.15.0`
  ```sh
  nvm install 26.15.0
  nvm use 26.15.0
  ```

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/m0nq/cloud-city.git
   cd cloud-city
   ```
2. Use the standalone Corepack release exercised by CI and enable it
   ```sh
   npm install --global corepack@0.36.0
   corepack enable
   corepack --version
   ```
   `package.json` is the source of truth for the package-manager version and
   integrity pin
   (`pnpm@12.26.0+sha512.5b4e5e08e703dcbc8bfe091e747d1cf70b3449d96da39137b050cb4904f3eaa4ce3cf9e45fb09a3290a64f03d8e8b370f95b90ef9a937fd00fb39f83348345a9`).
   Do not run `corepack use`, because it rewrites that declaration.
3. Install packages with the pinned manager
   ```sh
   corepack pnpm install --frozen-lockfile
   ```
4. Create a local environment file
   ```sh
   cp .env.example .env.local
   ```
5. Set the required environment variables in `.env.local` for ordinary local
   development
   - `WORDPRESS_API_URL`: required for blog and event content via WPGraphQL
   - `CC_API_KEY`: required for the default MailerLite newsletter signup
   - `CC_SIGNUP_PROVIDER`: optional server-only application selector; omit it for MailerLite, or set it to `brevo` only after the Brevo DOI activation decision is separately authorized. It is not a Brevo API input or an activation grant.
   - `CC_BREVO_API_KEY`: server-only Brevo authentication credential for the inactive qualification path.
   - `CC_BREVO_SIGNUP_LIST_ID`, `CC_BREVO_DOI_TEMPLATE_ID`, `CC_BREVO_DOI_REDIRECT_URL`: independent, required Brevo DOI request settings; list/template IDs remain account-specific, while the redirect must be exactly `https://www.cloudcityfestival.com/newsletter/confirmation`. Keep them out of browser-exposed or committed configuration.
   - `GA4_MEASUREMENT_ID`: optional locally, used for Google Analytics when configured
   - `MAILERLITE_FROM_EMAIL`: optional for the email-platform scripts, required when drafting campaigns
   - `MAILERLITE_FROM_NAME`: optional display name for draft campaigns and provider fallbacks
   - local scripts also support `.env`, but `.env.local` is the preferred single source for local setup

Next.js loads supported `.env*` files automatically for the app. Selected
standalone scripts explicitly load dotenv files; do not assume that WordPress
scripts load dotenv themselves. Keep real provider values in ignored local
files only; never copy them into a synthetic worktree or use them for
fixture-backed QA.

The newsletter server action validates field types, bounded lengths, email and
name shape, and the honeypot before constructing a provider. It returns only a
generic success/failure result and does not log provider payloads, keys, raw
errors, or addresses. Brevo uses the native DOI request with a bounded timeout
and no automatic retry; ambiguous mutating outcomes are surfaced generically and
are not retried. The public server action intentionally does not provide a live
Brevo transport: complete or dummy configuration alone cannot send a request.
Only an explicitly injected transport can exercise the adapter, preserving the
inactive qualification boundary. The current implementation does not provide
rate limiting, bot scoring, or provider-side duplicate/suppression proof, so
repeated requests and automated submissions remain activation-time
abuse-prevention dependencies. A successful request means confirmation was
requested, not that consent was confirmed.

This candidate uses server-side API-key authentication; Brevo also supports
OAuth bearer authentication. The native DOI request then requires the runtime
email, destination list ID, DOI template ID, and redirect URL; Cloud City maps
the optional name attributes when present. See the [official Brevo DOI API
reference](https://developers.brevo.com/reference/create-doi-contact). The
endpoint also offers an optional `contactPixelTrackingConsent` field. This
candidate intentionally does not infer or configure that value: Marketing's
consent and tracking policy remains governed by CLO-30. The Brevo factory enforces
the independently established exact intended production destination
`https://www.cloudcityfestival.com/newsletter/confirmation` in addition to the
configured URL. Synthetic tests may inject a separate fixture destination; that
override is not used by the public action. The Playwright harness uses the
test-only `CC_SYNTHETIC_PROVIDER_MODE=1` marker together with a loopback-only
`CC_SYNTHETIC_MAILERLITE_BASE_PATH`; the provider rejects the base path without
that marker or with a non-loopback URL. Do not set either value in a deployed
environment. The public action supplies neither a live Brevo transport nor
provider activation. Do not derive approval from the same
environment value, request headers, or `HOST_DOMAIN`. Effective route binding and
provider settings remain unverified. The confirmation page cannot establish
subscription status from a redirect or query parameter and shows neutral guidance
in production.

Marketing's current production intent is Cloud City / `dreaming@cloudcityfestival.com`
with monitored Reply-To `cloud.city.events@gmail.com`, a single future-event
audience, native DOI, anonymous campaign and transactional tracking, one-month
transactional log retention, and disabled future full-message preview storage.
These are intent-level reconciliation notes, not effective settings: actual list,
template, sender, tracking and retention configuration remain activation gates, and
no destructive retention change is made here.

Activation remains separately governed by [CLO-217](https://linear.app/cloud-city-fest/issue/CLO-217)
and the migration and consent responsibilities in [CLO-30](https://linear.app/cloud-city-fest/issue/CLO-30).
Before activation, Marketing must confirm the approved HTTPS redirect, list,
DOI template and sender, S01–S12 evidence ownership, consent/tracking policy,
legacy DOI/unsubscribe and welcome continuity, abuse and enumeration controls,
and rollback reconciliation for consent and audience state. Those dependencies
are separate from a code rollback and are not claims of this mock-only candidate.

### Worktree modes and fixture-backed QA

The workstation worktree helpers are the required path for repository
engineering workflow. Use `branchoff [--strict-bootstrap]
[--mode developer|synthetic] <ticket> <description words...>` to create an
authorized implementation branch and sibling worktree; use `reviewoff
[--strict-bootstrap] [--mode developer|synthetic] <pr-number>` to create or
refresh the same-repository independent-review worktree; and use `worktreeinit
[--quiet] [--mode developer|synthetic] [path]` for supported initialization or
recovery. Inspect the installed helper contract before invoking these commands;
do not substitute raw Git worktree creation, connector-created branches,
improvised package installation, or manual environment copying.

Use `worktreeinit --mode synthetic` for agent or verification work. It resolves
and verifies the repository root without copying local env or instruction
files, reading Keychain, seeding IDE metadata, preparing provider metadata, or
installing dependencies. It does not by itself verify your intended branch,
base/HEAD, or clean state; verify those separately before running commands.
Use developer mode for ordinary local setup so the helpers control approved
environment transfer, runtime setup, and pinned dependency installation.

For reproducible agent commands, use the workstation's `project-runtime.sh`
launcher with its synthetic, offline, package-manager-required mode. It
resolves the declared Node and Corepack/pnpm versions without relying on
ambient executables; its machine-specific filesystem path is intentionally not
part of this repository's onboarding contract. If a helper or launcher is
unavailable or fails, diagnose the specific prerequisite and stop rather than
silently bypassing the supported workflow.

For a credential-free browser check, use the current Playwright configuration.
It owns the loopback fixture and application processes, injects the synthetic
WordPress and MailerLite boundaries, and runs the accessibility suite. Do not
start parallel preview processes when using this command:

The declared Node/Corepack/pnpm dependencies and the pinned Chromium browser
must already be installed in the initialized worktree. This check does not
install dependencies or browsers; use the supported synthetic runtime setup
and stop if a prerequisite is unavailable.

```sh
CC_E2E_BASE_URL=http://127.0.0.1:3417 \
CC_FIXTURE_URL=http://127.0.0.1:4318 \
CC_E2E_MODE=production \
CC_E2E_USE_EXISTING_BUILD=0 \
corepack pnpm exec playwright test --config=playwright.config.ts
```

Use only loopback data and stop the processes you start. This is synthetic QA,
not a substitute for a developer-provided CMS configuration.

### Common Commands

- Start the local development server
  ```sh
  corepack pnpm dev
  ```
- Run the linter
  ```sh
  corepack pnpm lint
  ```
- Run the unit test suite
  ```sh
  corepack pnpm test:runInBand
  ```
- Create a production build
  ```sh
  corepack pnpm build
  ```

### CI/CD

- One `CI/CD Pipeline` workflow runs the exact pushed revision with a required,
  credential-free `verify` job. It includes the existing production-mode
  Playwright and axe suite and fails closed when tests are missing, skipped, or
  failed.
- On `main`, native job dependencies serialize `verify` → `deploy` →
  `public_smoke`. Deployment is main-only, rechecks the current remote `main`
  SHA before provider work and again before deployment, and production
  verification is required for the workflow to succeed. Main runs use GitHub's
  bounded native queue, with up to 100 pending runs; runs beyond that provider
  bound may be canceled, so latest-main liveness is bounded. Within the bound,
  out-of-order pushes and historical reruns cannot replace the latest eligible
  run; feature runs are independent by pushed SHA.
- The workflow uses the Node.js version from `.nvmrc`, the repo-pinned `pnpm`
  and Vercel CLI tooling, builds locally with `vercel build --prod`, deploys the
  exact prebuilt artifact, runs exact-deployment HTTP smoke, and then runs
  credential-free public Cloud City and CirquiTree browser smoke. Vercel Git
  deployment remains disabled in `vercel.json` so there is one deployment path.
- Verification failure blocks deployment. If a provider operation has uncertain
  outcome, reconcile provider state before retrying; after a successful deploy,
  rerun only failed production verification when possible so recovery does not
  redeploy the same revision. Public smoke first proves its checked-out release
  SHA still equals current `main`; an older smoke rerun fails closed after a
  newer release.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE EXAMPLES -->

## Usage

[//]: # 'Use this space to show useful examples of how a project can be used. Additional screenshots, code examples and demos'
[//]: # 'work well in this space. You may also link to more resources.'
[//]: # '_For more examples, please refer to the [Documentation](https://example.com)_'

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ROADMAP -->

## Roadmap

- [x] Add back to top links
- [ ] Add "components" document to easily copy & paste sections of the readme
- [ ] Multi-language Support
  - [ ] Spanish

[//]: # 'See the [open issues](https://github.com/othneildrew/Best-README-Template/issues) for a full list of proposed features ('
[//]: # 'and known issues).'

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->

## Contributing

[//]: # 'Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any'
[//]: # 'contributions you make are **greatly appreciated**.'
[//]: #
[//]: # 'If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also'
[//]: # 'simply open an issue with the tag "enhancement".'
[//]: # "Don't forget to give the project a star! Thanks again!"
[//]: #
[//]: # '1. Fork the Project'
[//]: # '2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)'
[//]: # "3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)"
[//]: # '4. Push to the Branch (`git push origin feature/AmazingFeature`)'
[//]: # '5. Open a Pull Request'

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CODE STANDARD -->

## Coding Standard

Always use clean coding
standards [JS](https://github.com/ryanmcdermott/clean-code-javascript), [TS](https://github.com/labs42io/clean-code-typescript)

- JS: Use [Google style guide](https://google.github.io/styleguide/jsguide.html)
  or [JS Semistandard](https://github.com/standard/semistandard)
- TS: Use [Google style guide](https://google.github.io/styleguide/tsguide.html)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->

## License

Distributed under the MIT License. See `LICENSE.txt` for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->

## Contact

[//]: # 'Your Name - [@your_twitter](https://twitter.com/your_username) - email@example.com'

LinkedIn: [![Linkedin Badge](https://img.shields.io/badge/-Monk%20Wellington-blue?style=flat&logo=Linkedin&logoColor=white)](https://linked.com/in/monkwellington)  
Project Link: [https://github.com/m0nq/cloud-city](https://github.com/m0nq/cloud-city)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ACKNOWLEDGMENTS -->

## Acknowledgments

[//]: # "Use this space to list resources you find helpful and would like to give credit to. I've included a few of my favorites"
[//]: # 'to kick things off!'
[//]: # '* [Choose an Open Source License](https://choosealicense.com)'
[//]: # '* [GitHub Emoji Cheat Sheet](https://www.webpagefx.com/tools/emoji-cheat-sheet)'
[//]: # "* [Malven's Flexbox Cheatsheet](https://flexbox.malven.co/)"
[//]: # "* [Malven's Grid Cheatsheet](https://grid.malven.co/)"

- [Img Shields](https://shields.io)
- [GitHub Pages](https://pages.github.com)
- [Font Awesome](https://fontawesome.com)
- [React Icons](https://react-icons.github.io/react-icons/search)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->

[contributors-shield]: https://img.shields.io/github/contributors/othneildrew/Best-README-Template.svg?style=for-the-badge
[contributors-url]: https://github.com/m0nq/cloud-city/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/othneildrew/Best-README-Template.svg?style=for-the-badge
[forks-url]: https://github.com/m0nq/cloud-city/forks
[stars-shield]: https://img.shields.io/github/stars/othneildrew/Best-README-Template.svg?style=for-the-badge
[stars-url]: https://github.com/m0nq/cloud-city/graphs/stargazers
[issues-shield]: https://img.shields.io/github/issues/m0nq/cloud-city.svg?style=for-the-badge
[issues-url]: https://github.com/m0nq/cloud-city/issues
[license-shield]: https://img.shields.io/github/license/othneildrew/Best-README-Template.svg?style=for-the-badge
[license-url]: https://github.com/m0nq/cloud-city/blob/master/LICENSE
[linkedin-shield]: https://img.shields.io/badge/-LinkedIn-black.svg?style=for-the-badge&logo=linkedin&colorB=555
[linkedin-url]: https://linkedin.com/in/monkwellington
[product-screenshot]: images/screenshot.png
[Next.js]: https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://reactjs.org/
[TailwindCSS]: https://img.shields.io/badge/Tailwind-20232A?style=for-the-badge&logo=tailwindcss&logoColor=61DAFB
[Tailwind-url]: https://tailwindcss.com/
[//]: # '[Vue.js]: https://img.shields.io/badge/Vue.js-35495E?style=for-the-badge&logo=vuedotjs&logoColor=4FC08D'
[//]: #
[//]: # '[Vue-url]: https://vuejs.org/'
[//]: #
[//]: # '[Angular.io]: https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white'
[//]: #
[//]: # '[Angular-url]: https://angular.io/'
[//]: #
[//]: # '[Svelte.dev]: https://img.shields.io/badge/Svelte-4A4A55?style=for-the-badge&logo=svelte&logoColor=FF3E00'
[//]: #
[//]: # '[Svelte-url]: https://svelte.dev/'
[//]: #
[//]: # '[Laravel.com]: https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white'
[//]: #
[//]: # '[Laravel-url]: https://laravel.com'
[//]: #
[//]: # '[Gatsby.js]: https://img.shields.io/badge/Gatsby-%23663399.svg?style=for-the-badge&logo=gatsby&logoColor=white'
[//]: #
[//]: # '[Gatsby-url]: https://www.gatsbyjs.com/'
