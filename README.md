# Campus Research Portal

The project includes a student home and research listings prototype, a student
profile, a student sign-in demo, a professor home and sign-in demo, a messaging
page, and a Figma-inspired professor applicant-review demo.

## Demo sign-in and home

Open `index.html` and enter the credentials for either demo account:

- Student: `student` / `student123`
- Professor: `professor` / `professor123`

The shared sign-in form routes students to the student home and professors to
the professor home based on their credentials. Sign-in is a front-end demo;
credentials and session state are handled in the browser and are not suitable
for real accounts.

The professor demo links to applicant review and includes a working sign-out.
The **Posts** tile opens the post builder; its drafts and published posts are
saved in browser storage only and are not connected to the database or student
research listings.
The **Profile** tile opens a design-preview profile with static sample details;
it is not connected to the professor profile database. Students can open the
same profile from an opportunity's **Professor Profile** button and return to
that opportunity.
Both demo logins are front-end only and are not suitable for real accounts.
Account registration is not configured.

The student home includes research listing search and filtering, an
opportunity detail view, and an editable student profile. Profile details,
applications, and resume metadata are stored in the browser.

## Messaging and applicant review

The local project includes a student/professor messaging page and a
Figma-inspired professor applicant-review demo.

- Find professors or students by name, research topic, department or major.
- Open or start a conversation, send messages in either direction, and view
  saved conversation history.
- Open the **Professor applicant review demo** link from the messaging page
  (or visit `/applicants.html`) to review applicants grouped by research
  listing. The demo supports listing filters, individual profiles, sample
  resume previews, per-listing accept/decline decisions, and denial reasons.

Applicant profiles, resumes, and applications use sample data. Review
decisions are held in page state and reset on refresh; they are not saved to
the database. Authentication and applicant APIs are not connected. The
existing database model supports applications, resumes, and decisions, but
the applicant demo is not wired to those server-side operations.

## Run locally

In VS Code, press F5 and choose **Launch student portal**. This starts a
static preview on port 8080.

For a quick preview of the static student home, run a local server from the
project directory:

```sh
python3 -m http.server 8000
```

Open <http://127.0.0.1:8000/> in a browser.
This static preview does not run the messaging API, so the sample-account
buttons on the messages page require the full setup below.

For the complete messaging project, Node.js 24 and npm are required. Follow the
[database setup](docs/DATABASE.md); it configures a local-only PostgreSQL
database and sample data.

```sh
npm ci
npm run db:generate
npm run db:init
npm run db:seed
npm start
```

`npm start` builds the applicant page and starts the messaging server. To
preview only the applicant UI without the messaging database, run
`npm run dev`; Vite opens `/applicants.html`.
After starting the server, use Messaging from the student home or open
<http://127.0.0.1:8000/messages.html#/messages>.

If port 8000 is occupied, set `PORT=8001` before `npm start` and open
<http://127.0.0.1:8001/>.

## Test

```sh
npm run lint
npm run typecheck
npm test
npm run test:db
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p 'test_uml.py' -v
```

The database integration tests require `TEST_DATABASE_URL` to point to a
separate local test database with migrations applied. Never use production
credentials or databases for local development or tests.

[Messaging behavior and acceptance criteria](docs/MESSAGING.md) ·
[Database setup](docs/DATABASE.md) · [UML diagrams](docs/uml/README.md)
