# Ontology Explorer

An interactive, browser-based ontology graph visualization tool built with Next.js, TypeScript, D3.js, and Tailwind CSS. Explore, edit, and version-control your ontologies with an intuitive force-directed graph interface.

![Ontology Explorer](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![D3.js](https://img.shields.io/badge/D3.js-7-F9A03C?style=flat-square&logo=d3.js)

## Features

### Interactive Graph Visualization
- **Force-directed graph** powered by D3.js with draggable nodes
- **Expand/collapse** nodes to focus on specific parts of the ontology
- **Zoom and pan** support for navigating large ontologies
- **Node positions persist** during exploration (saved per session)
- **Double-click disabled** to prevent accidental zoom

### Inline Editing
- **Click any node** to open the properties panel (640px wide)
- **Edit class properties** inline: label, description, color, group
- **Property management**: Add, edit, and remove properties with full CRUD
- **Relationship editing**: Update labels, cardinality, and connections
- **Real-time sync**: Changes reflect immediately in the graph

### Version Control
- **Semantic versioning**: Patch, minor, and major version bumps
- **Commit messages**: Document changes with descriptive messages
- **Author tracking**: Optional author attribution per version
- **Version history browser**: View all saved versions with metadata
- **One-click restore**: Load any previous version instantly
- **Full snapshots**: Each version stores the complete ontology state

### Data Management
- **Local persistence**: All data saved to browser localStorage
- **JSON export**: Download ontology as structured JSON
- **Sample data included**: Pre-loaded medical device digital twin ontology
- **Add new classes**: Dialog-based creation with properties and relationships

### UI/UX
- **Dark theme**: Carefully crafted color scheme (#0f1117 canvas, #161b27 panels)
- **Cyan accent**: #00e5ff highlights and interactive elements
- **Responsive layout**: Adapts to different screen sizes
- **Loading states**: Smooth transitions and feedback
- **Dirty indicator**: Amber dot shows unsaved changes

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Visualization**: D3.js 7
- **Icons**: Lucide React
- **State**: React hooks with localStorage persistence

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ontology-explorer.git
cd ontology-explorer

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
# Create optimized production build
npm run build

# Start production server
npm start
```

## Usage Guide

### Exploring the Graph
- **Click a node** to view and edit its properties
- **Drag nodes** to rearrange the layout
- **Double-click a node** to expand/collapse its children
- **Click background** to deselect and close the panel

### Editing Ontology
1. Select a node from the graph
2. Edit fields directly in the properties panel
3. Add/remove properties using the inline controls
4. Changes auto-save to localStorage

### Saving Versions
1. Click **"Save Version"** in the toolbar
2. Select bump type (Patch/Minor/Major)
3. Enter a commit message describing changes
4. Optionally add your name as author
5. Click **"Save Version"** to create the snapshot

### Loading Previous Versions
1. Click **"Versions"** in the toolbar
2. Browse the version history list
3. Click **"Load"** on any previous version
4. The graph will refresh with the selected version's data

### Exporting Data
- Click **"Download JSON"** to export the current ontology as a JSON file
- Filename format: `{ontology-id}-v{version}.json`

## Project Structure

```
ontology-explorer/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main application page
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Global styles
│   │   └── favicon.ico           # App icon
│   ├── components/
│   │   ├── GraphCanvas.tsx       # D3.js force-directed graph
│   │   ├── PropertiesPanel.tsx   # Inline editing panel
│   │   ├── Toolbar.tsx           # Top navigation bar
│   │   ├── AddNodeDialog.tsx     # Create new class dialog
│   │   ├── SaveDialog.tsx        # Version save dialog
│   │   └── VersionManager.tsx    # Version history browser
│   ├── hooks/
│   │   └── useOntology.ts        # Central state management
│   ├── types/
│   │   └── ontology.ts           # TypeScript type definitions
│   └── lib/
│       └── data.ts               # Sample ontology data
├── public/                        # Static assets
├── package.json                   # Dependencies
├── next.config.ts                 # Next.js configuration
├── tsconfig.json                  # TypeScript configuration
├── tailwind.config.ts             # Tailwind CSS configuration
└── README.md                      # This file
```

## Data Model

The ontology follows this structure:

```typescript
interface Ontology {
  id: string;
  label: string;
  description: string;
  version: string;
  classes: OntologyClass[];
  relationships: OntologyRelationship[];
}

interface OntologyClass {
  id: string;
  label: string;
  description: string;
  properties: OntologyProperty[];
  superClasses: string[];
  meta: { color: string; group: string };
}

interface OntologyRelationship {
  id: string;
  label: string;
  source: string;
  target: string;
  cardinality: string;
}
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires localStorage support for data persistence.

## Development

### Key Decisions

1. **Client-side only**: All data stored in browser localStorage — no backend required for single-user workflows
2. **D3 + React**: D3 handles the graph rendering imperatively while React manages the application state
3. **Force remount on version load**: Graph completely remounts when loading versions to ensure clean state
4. **Hydration-safe**: Initializes with null state, loads from localStorage in useEffect to avoid SSR mismatches

### Future Enhancements

- [ ] Backend API for multi-user collaboration
- [ ] Import from OWL/RDF formats
- [ ] Search and filter nodes
- [ ] Undo/redo support
- [ ] Custom relationship types
- [ ] Export to PNG/SVG
- [ ] Keyboard shortcuts

## License

MIT License — feel free to use, modify, and distribute.

## Contributing

Contributions welcome! Please open an issue or pull request for:
- Bug fixes
- Feature requests
- Documentation improvements
- Code refactoring

---

Built with care for ontology engineers and knowledge graph enthusiasts.
