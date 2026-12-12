# AlgoPath

<p align="center">
  <strong>Adaptive Competitive Programming Mastery & Learning Path Engine</strong>
</p>

AlgoPath is an intelligent, adaptive learning platform designed to help competitive programmers identify their weaknesses, strengthen foundational algorithmic concepts and achieve their target competitive programming ratings.

Instead of following a generic problem-solving roadmap, AlgoPath analyzes a programmer's practice history, evaluates concept-level mastery, detects missing prerequisites and generates a personalized learning path based on actual performance.

The goal is simple: **Help competitive programmers understand not just what they are struggling with, but why they are struggling and what they should learn next.**

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [How AlgoPath Works](#how-algopath-works)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Firebase Configuration](#firebase-configuration)
- [Codeforces Integration](#codeforces-integration)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Competitive programming requires more than solving problems consistently. It requires a strong understanding of algorithmic concepts and the relationships between them.

A programmer struggling with Dynamic Programming, for example, might not necessarily have a problem with DP itself. The actual weakness could be in recursion, state transitions or graph traversal.

Traditional learning platforms often recommend problems based on difficulty or topic without identifying these underlying knowledge gaps.

AlgoPath addresses this problem through an adaptive, data-driven learning system.

It combines:
- Competitive programming performance analytics.
- Algorithmic concept dependency graphs.
- Skill and mastery profiling.
- Missing prerequisite detection.
- Root-cause analysis.
- Personalized learning path generation.
- Before-and-after performance measurement.
- AI-powered mentorship explanations.

---

## Key Features

### 1. Skill Mastery Dashboard

Provides a comprehensive overview of a programmer's algorithmic strengths and weaknesses.

Features include:
- Concept-wise mastery scores.
- Accuracy and problem-solving statistics.
- Average attempts per problem.
- Average solving time.
- Hint dependency analysis.
- Verdict distribution (AC, WA, TLE, RE, MLE).
- Mastery classification from Beginner to Grandmaster.

The mastery engine evaluates multiple performance indicators rather than relying exclusively on problem-solving accuracy.

### 2. Algorithmic Dependency Graph

Visualizes relationships between different algorithmic concepts through a prerequisite dependency graph.

This helps programmers understand:
- Which concepts are foundational.
- Which advanced concepts depend on earlier knowledge.
- Which prerequisite concepts need improvement.
- How mastering one concept unlocks other algorithmic topics.

The dependency graph forms the foundation of AlgoPath's adaptive learning mechanism.

### 3. Missing Prerequisite Detection

One of AlgoPath's core features is its ability to identify the underlying reasons behind poor performance.

Instead of simply recommending more problems from a weak topic, the prerequisite detection engine traverses the dependency graph to identify earlier concepts with insufficient mastery.

For example:

A programmer struggling with Dynamic Programming may have an underlying weakness in Recursion or State Transition Design.

AlgoPath identifies these potential root causes and provides an explainable dependency chain.

### 4. Adaptive Learning Roadmap

Generates a personalized learning roadmap based on:
- Current mastery levels.
- Target competitive programming rating.
- Identified root causes.
- Prerequisite dependencies.
- Previously completed concepts.
- Downstream learning impact.

The roadmap prioritizes foundational weaknesses and high-impact concepts while avoiding unnecessary repetition of already-mastered topics.

Each recommendation includes an explanation of why the concept has been prioritized.

Users can also track their progress through recommended concepts and practice milestones.

### 5. AI-Powered Mentor

Integrates Google's Gemini API to provide evidence-grounded explanations of detected weaknesses.

The AI mentor analyzes:
- Current and target ratings.
- Struggling concepts.
- Root prerequisite concepts.
- Dependency chains.
- Mastery and accuracy metrics.
- Submission verdict distributions.

It produces:
- Root-cause diagnosis.
- Concrete algorithmic mental models.
- Debugging checklists.
- Actionable next-practice recommendations.

The AI mentor is designed to base its explanations on actual performance telemetry rather than generic programming advice.

### 6. Codeforces Integration

Supports synchronization with Codeforces through its public API.

Users can retrieve:
- Codeforces profile information.
- Current and maximum ratings.
- User rank.
- Recent problem submissions.
- Problem ratings and verdicts.
- Contest rating history.

The backend processes submission history and groups attempts by problem to derive useful practice statistics.

### 7. Before-and-After Analytics

Tracks improvements in competitive programming performance over time.

The analytics module compares baseline and current performance using:

- Overall mastery score.
- Problem-solving accuracy.
- Average solving time.
- Average problem rating.
- Average hints used.
- Contest rating.
- Individual concept mastery changes.

It also provides weekly practice trends and topic-wise performance comparisons.

### 8. Practice Log

Allows users to maintain structured records of their problem-solving activity.

Each submission can capture:
- Problem ID and title.
- Associated algorithmic concept.
- Problem rating.
- Verdict.
- Number of attempts.
- Solving time.
- Hints used.
- Submission date.

This information feeds directly into the skill profiling and recommendation engines.

### 9. Cloud Data Persistence

Uses Firebase Authentication and Cloud Firestore to support:
- Google authentication.
- User profile persistence.
- Practice submission storage.
- Learning roadmap progress.
- Performance snapshots.
- Cross-session progress synchronization.

---

## How AlgoPath Works

The platform follows a multi-stage analytical pipeline.

**Step 1 – Collect Performance Data**

Collects practice history through Codeforces synchronization and manually recorded submissions.

**Step 2 – Build Skill Profiles**

The skill profiler evaluates individual concepts using accuracy, attempt efficiency, difficulty coverage and solving independence.

**Step 3 – Detect Weaknesses**

The prerequisite detection engine identifies struggling concepts and explores their prerequisite dependencies to locate potential root causes.

**Step 4 – Generate Personalized Roadmaps**

The adaptive path generator prioritizes foundational concepts, prerequisite order, mastery gaps and downstream learning impact.

**Step 5 – Track Learning Progress**

Users complete recommended practice milestones, update roadmap progress and record assessment scores.

**Step 6 – Measure Improvement**

The analytics engine compares baseline performance against current performance to quantify progress.

**Step 7 – Generate AI Explanations**

The Gemini-powered mentor provides technical explanations and actionable recommendations using the detected performance metrics.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Build Tool | Vite 8 |
| Backend | Node.js, Express |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore |
| AI Integration | Google Gemini API |
| Competitive Programming Data | Codeforces API |
| Animations | Motion |
| Icons | Lucide React |
| Development Runtime | TSX, Bun lockfile |

---

## Project Architecture

```text
AlgoPath/
│
├── public/
│   └── assets/
│
├── src/
│   │
│   ├── components/
│   │   ├── BeforeAfterAnalyticsView.tsx
│   │   ├── DependencyGraphView.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── LearningRoadmapView.tsx
│   │   ├── MasteryOverview.tsx
│   │   ├── PracticeLogView.tsx
│   │   └── ProfileSyncModal.tsx
│   │
│   ├── data/
│   │   ├── conceptGraph.ts
│   │   └── presets.ts
│   │
│   ├── engine/
│   │   ├── analyticsEngine.ts
│   │   ├── pathGenerator.ts
│   │   ├── prerequisiteDetector.ts
│   │   └── skillProfiler.ts
│   │
│   ├── services/
│   │   └── firestoreService.ts
│   │
│   ├── types/
│   │   └── cp.ts
│   │
│   ├── App.tsx
│   ├── firebase.ts
│   ├── index.css
│   └── main.tsx
│
├── firestore.rules
├── firestore.rules.test.ts
├── security_spec.md
├── server.ts
├── firebase-applet-config.json
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Core Engine Modules

| Module | Responsibility |
|---|---|
| `skillProfiler.ts` | Calculates concept-level mastery and performance metrics. |
| `prerequisiteDetector.ts` | Identifies missing prerequisites and potential root causes. |
| `pathGenerator.ts` | Generates adaptive learning paths using prerequisite topology and priority scoring. |
| `analyticsEngine.ts` | Calculates before-and-after performance comparisons and weekly trends. |
| `conceptGraph.ts` | Defines the algorithmic concept dependency graph. |
| `presets.ts` | Provides predefined programmer profiles and practice histories. |

---

## Getting Started

Follow these instructions to run AlgoPath locally.

### Prerequisites

Make sure you have:

- Node.js compatible with Vite 8.
- npm or Bun.
- A Firebase project.
- A Google Gemini API key (optional, required for AI mentor functionality).
- A Codeforces account (optional, required for live profile synchronization).

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/AlgoPath.git
```

Navigate into the project directory:

```bash
cd AlgoPath
```

### 2. Install Dependencies

Using npm:

```bash
npm install
```

Alternatively, using Bun:

```bash
bun install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
```

### 4. Configure Firebase

Set up your Firebase project and configure the application credentials.

Enable:
- Firebase Authentication.
- Google Sign-In provider.
- Cloud Firestore.

Configure the Firebase client settings in `firebase-applet-config.json` according to your Firebase project.

Deploy the included Firestore security rules:

```bash
firebase deploy --only firestore:rules
```

Make sure the Firestore database and configured database ID match the application configuration.

### 5. Start the Development Server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:3000
```

---

## Environment Configuration

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | API key used by the Gemini-powered AI mentor. |
| `APP_URL` | Base URL of the deployed application. |

The Gemini API key must remain on the server side and should never be exposed through frontend environment variables.

The `.env.example` file provides a template for configuration.

---

## Firebase Configuration

AlgoPath uses Firebase Authentication and Cloud Firestore for user authentication and persistent storage.

The Firestore data structure follows this general organization:

```text
users/
  {userId}/
    profile

    submissions/
      {submissionId}

    roadmapProgress/
      {conceptId}

    snapshots/
      {snapshotId}
```

The included Firestore security rules enforce:
- Owner-only profile access.
- Verified-email requirements for writes.
- Ownership validation for user subcollections.
- Immutable ownership and creation timestamps.
- Strict document field validation.
- Bounded input sizes and lists.
- Denial of unauthorized access by default.

Refer to `security_spec.md` for the security invariants and adversarial test scenarios.

---

## Codeforces Integration

AlgoPath uses the Codeforces API through a server-side Express endpoint.

The synchronization endpoint is:

```http
GET /api/codeforces/sync?handle=YOUR_HANDLE
```

It retrieves profile information, submission history and contest rating history.

The server processes recent submissions, groups attempts by problem and normalizes verdicts into:

- AC – Accepted
- WA – Wrong Answer
- TLE – Time Limit Exceeded
- RE – Runtime Error
- MLE – Memory Limit Exceeded

The processed information is returned to the frontend for analysis.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server. |
| `npm run start` | Starts the application server. |
| `npm run build` | Builds the production frontend. |
| `npm run preview` | Previews the Vite production build. |
| `npm run lint` | Runs TypeScript type checking. |
| `npm run clean` | Removes generated build artifacts. |

---

## Security

Security is an important part of AlgoPath's architecture.

The application uses Firebase Authentication and Firestore Security Rules to protect user-specific data.

Important security considerations:

- Never commit `.env` files or private API keys.
- Keep Gemini API credentials on the server.
- Configure Firestore rules before using a production database.
- Restrict access to user-owned documents.
- Use verified authentication for database writes.
- Review Firebase configuration before deployment.

---

## Future Improvements

Potential directions for extending AlgoPath include:

- Support for additional competitive programming platforms such as LeetCode and AtCoder.
- More granular algorithmic concept classification.
- Improved mastery estimation using larger submission histories.
- Advanced recommendation algorithms.
- Automated practice problem recommendations.
- Personalized daily and weekly learning goals.
- More detailed contest performance analytics.
- Expanded AI-driven debugging assistance.
- Additional assessment mechanisms for validating concept mastery.

---

## Contributing

Contributions, suggestions and feature requests are welcome!

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feature/your-feature-name
```

3. Implement your changes.
4. Commit your changes.

```bash
git commit -m "Add: your feature description"
```

5. Push your branch.

```bash
git push origin feature/your-feature-name
```

6. Open a Pull Request.

---

## License

A license has not yet been specified in this repository. Please check with the repository owner before using or redistributing the project.

---


## 📖 Acknowledgements

- [Google AI Studio](https://aistudio.google.com/apps) – AI-powered development platform used during project development.
- The open-source developer community for the tools and libraries used in this project.

---

## 👩‍💻 Author

**Oishee Biswas**

GitHub: [@selenophile-67](https://github.com/selenophile-67)

---

## 👥 Contributors

Developed as part of the HOLOCRON Hackathon.

Team members and their respective GitHub profiles are here:

- **[Oishee Biswas](https://github.com/selenophile-67)** — Frontend
- **[Sneha Ghosh](https://github.com/endymion-div)** — Backend
- **[Srimaa Priyadarsini Sahoo](https://github.com/Sri282009)** — UI/UX Designing

---

⭐ If you find this project interesting, consider giving the repository a star!

**Made with ❤️ and a passion for building cinematic web experiences.**

---

<p align="center">
  <strong>AlgoPath – Your weaknesses are not roadblocks. They are your next learning milestones.</strong>
</p>
