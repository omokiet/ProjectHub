*Read this in other languages: [English](README.md) | [Tiếng Việt](README.vi.md).*

# ProjectHub

ProjectHub is an offline-first, high-performance task and project management desktop application. Designed to provide zero-latency operations and total data privacy, ProjectHub operates entirely on your local machine without requiring an internet connection or cloud syncing.

## Features

- **Offline-First Architecture**: All data is stored locally in an embedded database. Absolute data privacy and zero latency.
- **Task Management**: Organize workflows using Kanban boards, List views, or Calendars. Supports task hierarchy (parent/sub-tasks), deadlines, and prioritization.
- **Project & Milestone Tracking**: Group tasks into dedicated projects. The backend dynamically calculates and aggregates progress percentages.
- **Knowledge Base**: Integrated Markdown editor for project-level notes and documentation.
- **Interactive Guide**: Built-in step-by-step interactive onboarding tour (`driver.js`) and persistent Help Center modal for seamless onboarding.
- **File Attachments**: Attach local files directly to tasks. The system stores file paths instead of binaries to keep the database lightweight, opening files natively via the OS default application.
- **Task Comments**: Maintain chronological logs and updates for individual tasks.
- **Data Portability**: One-click JSON export to backup the entire workspace.

## Tech Stack

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS v4 (Custom design tokens, no bloated UI libraries)
- **State Management**: TanStack Query (React Query)
- **Desktop Framework**: Tauri v2
- **Backend Core**: Rust
- **Database**: SQLite (via `rusqlite`)

## Use Cases

- **Freelancers & Solo Developers**: Manage multiple client projects, track tasks, and store reference files in one unified local environment.
- **Privacy-Conscious Professionals**: Handle sensitive data, NDAs, or proprietary information safely without third-party cloud exposure.
- **Offline Workers**: Maintain full productivity in air-gapped environments, during travel, or in areas with unstable internet.
- **Researchers & Students**: Organize milestones, log daily tasks, and link local PDFs/documents directly to action items.

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Rust](https://www.rust-lang.org/tools/install) (1.70 or higher)
- System-specific build tools for Tauri (e.g., C++ Build Tools for Windows).

### Development

1. **Clone the repository:**
   ```bash
   git clone <repository_url>
   cd ProjectHub
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run tauri dev
   ```

### Production Build

To compile the application into a standalone executable:

```bash
npm run tauri build
```

*The compiled installer and executable will be generated inside the `src-tauri/target/release/` directory.*
