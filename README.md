# DevHub

A personal library for devotional and Sanskrit texts: read them verse by verse, listen to them, look words up, take
sentences apart, and ask questions about them. It runs as one Next.js app with a MongoDB database, and installs on a
phone or desktop as a PWA.

The version that is running is shown at the foot of the sidebar, in the user menu and in Settings.

## What it does

| Area | What you can do there |
| --- | --- |
| **Dashboard** | *Continue reading* with the books read last, today's and the week's devotional quick access, bookmarks, and the day's Panchangam for Calgary or Tirupati |
| **Library** (Gods, Authors, texts) | Texts as a tree of books, chapters and verses, each in several scripts and languages, with meanings, notes, commentaries, images and audio. Export and import any part of it as a ZIP |
| **Reader** | *Read* on any book or chapter: contents, go to verse, a second script, focus mode, and listening that follows the verse, at the speed you choose and with a pause between verses. Verses without a recording are recorded as you listen. Your place is kept, also on other devices: resume from the dashboard or from the page of the book or chapter |
| **Audio** | Record one verse, or a whole book or chapter in the background; choose the model, voice and speed |
| **Ask AI** | Questions answered from the library, with sources; dictation and answers read aloud. *Fill with AI* writes missing meanings and word-by-word notes |
| **Universe** | A 3D graph of the people, places and ideas in the texts, built by the AI knowledge index |
| **Canon** | The nine [Viśvarūpa](https://github.com/HimanshuMohanty-Git24/visvarupa) texts, read straight from their files, with relations that cite their verses |
| **Dictionary** | 33 Sanskrit, Telugu and English dictionaries: search in any script, full-text search, saved searches, compare and export |
| **Sanscript** | An editor that types Indian scripts, a script converter, and a playground of connected tools: sandhi, parsing, metre, word tags, dictionaries |
| **Assets** | Browse and upload images and audio |
| **Scraper** | Bring texts in: Sanskrit Sahitya, Sacred Texts, Sthotranidhi, Viśvarūpa packs, dictionaries |
| **Admin** | Users, roles, password resets, and who may sign up |

Built with Next.js 16 (App Router, Turbopack), React 19, TypeScript, Prisma 6 on MongoDB, Auth.js v5, TanStack Query,
Tailwind CSS 4 and shadcn/ui.

## Getting started

You need Node.js 24, pnpm 9 and a MongoDB **replica set**. A single node is enough, but a standalone server is not:
saving uses transactions. MongoDB Atlas is already a replica set.

1. Install the packages, then generate the Prisma client (installing does not do that):

   ```sh
   pnpm install
   pnpm db:gen
   ```

2. If you have no database, start one in Docker. Run the second command a few seconds after the first:

   ```sh
   docker run -d --name devhub-mongo -p 27017:27017 -v devhub-mongo:/data/db mongo:7 --replSet rs0
   docker exec devhub-mongo mongosh --quiet --eval 'rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })'
   ```

   Its address is `mongodb://localhost:27017/devhub?directConnection=true`.

3. Copy `.env.sample` to `.env` and fill it in. The [table below](#environment-variables) says what is needed. Create the
   data folder too, as the Panchangam fails without it:

   ```sh
   cp .env.sample .env
   mkdir -p data
   ```

4. Create the collections and indexes, then start the app:

   ```sh
   pnpm db:push
   pnpm dev
   ```

5. Open <http://localhost:3000>, sign up with an address listed in `ADMIN_EMAILS`, and sign in. That account becomes an
   administrator.

Sign-up is open to everyone until you restrict it in **Admin → Settings**, and anyone signed in can edit the library.

### Environment variables

| Variable | Needed | For |
| --- | --- | --- |
| `DATABASE_URL` | yes | MongoDB address, with the database name |
| `AUTH_SECRET` | yes | Signs sessions: `openssl rand -base64 32` |
| `TOTP_ENCRYPTION_KEY` | yes | Encrypts two-factor secrets and AI keys. Without it a publicly known default is used; after changing it, both have to be entered again |
| `NEXT_PUBLIC_APP_URL` | yes | The app's own address, for links in emails |
| `ADMIN_EMAILS` | yes | Comma-separated addresses that become administrators when they sign in |
| `DATA_FOLDER` | no | Where files are kept (default `./data`) |
| `AUTH_TRUST_HOST` | behind a proxy | `true` in production |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | no | [Sign in with Google](https://console.cloud.google.com/apis/credentials) |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | no | [Sign in with GitHub](https://github.com/settings/apps) |
| `AUTH_RESEND_KEY`, `SMTP_FROM` | no | Email through [Resend](https://resend.com): sign-in links and welcome mail. In development, mail only goes to `ADMIN_EMAILS` |
| `TTS_UTILS_URL` | no | OpenAI-compatible speech server, for recording verses, reading aloud and dictation. Without it, reading aloud and dictation use the browser's own |
| `TTS_MODEL`, `TTS_VOICE` | no | Model and voice when none is chosen |
| `SANSCRIPT_UTILS_URL` | no | GraphQL service behind the playground's grammar tools |
| `AI_*` | no | One AI provider, and the embeddings for the knowledge index; see `.env.sample` |

AI providers (Claude, OpenAI, Gemini, OpenRouter, Ollama and others) are normally added in the app, under
**Settings → AI**. The `APPWRITE_*` and `POSTGRES_*` lines in `.env.sample` are not used. The two service addresses in
it are examples from a home network: empty them if you don't run those services.

## Bringing texts in

Everything here can be done in the app under **Scraper**. The commands do the same from a terminal.

| Source | Files | Command | Guide |
| --- | --- | --- | --- |
| Dictionaries | SQLite files in `data/dict` | `pnpm dict:pipeline mw ap90` | [Dictionaries](src/lib/dictionary/README.md) |
| Sanskrit Sahitya | a clone in `data/sanskritsahitya-com-data` | `pnpm sahitya:pipeline meghadutam` | [Sanskrit Sahitya](src/lib/sahitya/README.md) |
| Viśvarūpa packs | `data/visvarupa`, fetched by `sync` | `pnpm visvarupa sync` | [Viśvarūpa](docs/visvarupa-integration.md) |

`pnpm dict:pipeline --status`, `pnpm sahitya:pipeline --status` and `pnpm visvarupa list` show what is there without
changing anything.

On a server without git, an administrator opens **Canon** and presses **Load the texts**, or uploads a ZIP there. That
only makes the Canon readable. Importing a pack into the library is a separate step, one pack at a time.

## Commands

| Command | Does |
| --- | --- |
| `pnpm dev` | Start for development |
| `pnpm build`, `pnpm start` | Build for production and run it |
| `pnpm lint` | ESLint |
| `pnpm test` | Jest, for the logic in `src/lib`, hooks and components |
| `pnpm db:gen` | Generate the Prisma client into `src/app/generated` |
| `pnpm db:push` | Apply the schema's collections and indexes (`db:migrate` does not work with MongoDB) |
| `pnpm db:studio` | Browse the database |
| `pnpm dev:emails` | Preview the email templates on port 3008 |
| `pnpm pwa:assets` | Redraw the app icons and splash screens; colours and devices are in `src/config/pwa.json` |

## Releasing and deploying

```sh
pnpm release:patch   # or release:minor, release:major
```

This raises the version, commits, tags and pushes. The `v*.*.*` tag starts the
[GitHub workflow](.github/workflows/docker-publish.yml), which builds the Docker image, pushes it to
`ghcr.io/hareeshbabu82ns/devhub-next` and then **deploys it to production**. Pushing to `main` without a tag deploys
nothing. A pull request only checks that the image builds.

The workflow needs three repository secrets for the deployment: `DEPLOYMENT_HOST`, `DEPLOYMENT_APP_UUID` and
`DEPLOYMENT_TOKEN`.

On the server:

- **Mount a permanent volume** at the data folder (`/app/data` unless `DATA_FOLDER` says otherwise). Uploads, recordings
  and the Canon's texts live there and are lost with the container if it is not on a volume.
- **Run `pnpm db:push` after a release that changes `prisma/schema.prisma`**, from a machine that can reach the
  production database. Deploying does not do it.
- `GET /api/health` answers 200 when the app reaches its database and 503 when it does not. The image uses it as its
  health check.
- A proxy in front of the app has to allow large request bodies for uploads.

## Where things are

```
prisma/schema.prisma       database schema
src/app/(app)/             pages for signed-in users; (auth)/ has sign-in and sign-up
src/app/api/               HTTP routes: AI, speech, uploads, exports, health
src/app/actions/           shared server actions; the others sit beside their page
src/components/            UI, with one folder per feature in features/
src/lib/                   logic: ai, audio, dictionary, sahitya, visvarupa, panchangam, auth
src/proxy.ts               sends visitors who are not signed in to the sign-in page
data/                      files on disk, not in git
docs/, specs/              guides and feature specs
```

More guides: [Panchangam](docs/panchangam-architecture.md), [fonts](docs/indian-fonts-usage.md),
[typing Indian scripts](docs/webime-customization.md), [tests](docs/testing-setup.md),
[Canon images](docs/visvarupa-image-prompts.md),
the logo and the app's own pictures [in colour](docs/visvarupa-app-image-prompts.md) and
[in gold](docs/visvarupa-app-image-prompts-gold-accent.md), images of the gods [in colour](docs/visvarupa-god-image-prompts.md) and
[in gold](docs/visvarupa-god-image-prompts-gold-accent.md), images of symbols and sacred objects
[in colour](docs/visvarupa-symbol-image-prompts.md) and [in gold](docs/visvarupa-symbol-image-prompts-gold-accent.md).

## Known gaps

- The Terms and Privacy pages linked at sign-up don't exist yet.
- Nobody can reset their own password from the sign-in page: *Forgot password?* offers a sign-in link by email instead,
  which needs Resend. An administrator can reset a password in **Admin → Users**.
- Bhagavatam, Vedas and Upanishads in the Scraper are placeholders.

## Maintainer notes

<details>
<summary>Spec Kit</summary>

```sh
curl -LsSf https://astral.sh/uv/install.sh | sh     # uv, if missing
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init --here --ai copilot
```

Order: `/speckit.constitution` (once per project), `/speckit.specify`, `/speckit.clarify` (optional), `/speckit.plan`,
`/speckit.tasks`, `/speckit.analyze` (optional), `/speckit.implement`.

</details>

<details>
<summary>Mounting a network share into the data folder</summary>

```sh
docker inspect <container>      # find where its data folder is on the host
mkdir <data folder>/mnt_books
mount -t cifs //<server>/books <data folder>/mnt_books -o username=<user>,password=<password>,rw,vers=2.1
umount <data folder>/mnt_books
```

</details>

## Licence

[MIT](LICENSE). The Viśvarūpa graph shown in the Canon is CC BY 4.0, and its source texts keep their own licences.
