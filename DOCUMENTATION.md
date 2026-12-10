# ETE — Enhanced Spotify Audio Space (MERN + 3D + GSAP)

**Student:** Sanjay R A | **Class:** 2 MSAIM | **Roll No:** 2648555  
**Benchmarking Platform:** Spotify  
**Project Scope:** Focused Full-Stack System Enhancements (Home Screen Control & Library/Folder Organization)

---

## 1. Application Overview

**ETE Studio** is a full-stack MERN web application built around a lightweight Spotify-inspired benchmarking shell. Rather than recreating the entire commercial Spotify platform (authentication, billing, DRM streaming, or social feeds), the application focuses on solving two clearly defined UX gaps identified in the case study:

1. **Home Screen Control:** Standard Spotify users cannot choose which shelves appear on their Home screen or reorder them. ETE introduces a **Customize Home** mode where users can show, hide, and drag-to-reorder whole sections, apply quick presets (`All Content`, `Music Only`, `Podcasts & Shows`, `Focus Mode`), preview changes live, and persist or reset layouts in MongoDB.
2. **Library & Folder Organization:** Managing playlists across folders in Spotify's narrow sidebar is slow and error-prone. ETE introduces a **full-width Library Manager** and dedicated **Folder Views** featuring a visible **New Folder** button, `Ctrl`/`Shift` multi-select, drag-and-drop into folders, bulk move, batch playlist addition, and soft-delete with an **Undo Toast**.
3. **External Track Import & SongDNA Studio:** A supporting 5th screen (**Import Studio**) connects to the external **iTunes Search API** (with curated offline fallback) and MongoDB aggregations to import real tracks with playable 30-second audio previews, album artwork, and generated **SongDNA** profiles.

---

## 2. Implemented Features (5 Interconnected Screens)

| # | Screen / Route | Key Components | Implemented Features |
| :--- | :--- | :--- | :--- |
| **1** | **Home** (`/`) | `HomeFeed`, `FilterChips`, `ShelfSection`, `MediaCard`, `CardHoverMenu`, `SplineShowcase` | Persisted custom shelves, preset filter chips, hover Play/Queue/Context menu, GSAP ScrollTrigger reveals, and an interactive WebGL 3D Audio Core synced to track BPM & energy. |
| **2** | **Customize Home** (`/customize`) | `LayoutEditor`, `SortableSectionRow`, `PresetPicker`, `HomePreview` | Drag-and-drop & arrow reordering of whole sections, Show/Hide toggles, 4 quick presets, real-time `HomePreview`, MongoDB save & reset. |
| **3** | **Library Manager** (`/library`) | `LibraryToolbar`, `FolderTree`, `LibraryTable`, `BulkActionBar` | Visible `New Folder` & `New Playlist` creation, `Ctrl`/`Cmd` toggle & `Shift` range multi-select, drag-to-folder drop targets, sorting, bulk move, and safe delete with `UndoToast`. |
| **4** | **Folder View** (`/folder/:id`) | `FolderHeader`, `LibraryTable`, `AddPlaylistsDialog`, `BulkActionBar` | Inline folder rename, batch-add playlists modal (`AddPlaylistsDialog`), remove playlists from folder, and folder deletion. |
| **5** | **Import Studio** (`/discover`) | `DiscoverStudio` | Live external music search (iTunes Search API), one-click batch import into MongoDB, manual track/podcast creator, live MongoDB analytics strip, and instant playback of imported tracks. |

### Shared Persistent Shell
- **`AppShell` & `TopBar`**: Navigation history arrows, global search filter, route pills, and right-panel toggle.
- **`LibrarySidebar`**: Persistent folder drop targets and pinned playlists.
- **`RightPanel`**: Now Playing artwork, **SongDNA** bars (Energy, Danceability, Valence, Acousticness), Lyrics/Notes, Up Next Queue, and a 3D Orb visualizer toggle.
- **`PlayerBar`**: Persistent bottom playback bar with HTML5 Audio streaming (`previewUrl`) + Web Audio API synth fallback, seek bar, and volume control.
- **`ContextMenu` & `UndoToast`**: Right-click actions across cards/rows and timed Undo recovery for bulk moves/deletes.

---

## 3. Technology Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Markup & Styling** | **HTML5**, **CSS3**, **Tailwind CSS v4** (`@tailwindcss/vite`), Lucide Icons (`lucide-react`) |
| **Frontend Framework** | **React 19** (`React.lazy`, `Suspense`, `ErrorBoundary`, `Context + useReducer`, Custom Hooks), **React Router v7** |
| **3D & Motion** | **GSAP** (`gsap`, `ScrollTrigger`, `@gsap/react`), **Three.js** (3D Audio Core & 36-bar equalizer), **Spline** (`@splinetool/react-spline`) |
| **Build Tooling** | **Vite 8** with `/api` dev proxy to Express |
| **Backend Runtime** | **Node.js**, **Express.js** (`cors`, `dotenv`, modular routers) |
| **Database** | **MongoDB** & **Mongoose** (`MediaItem`, `Folder`, `Playlist`, `HomeLayout` schemas + auto-seeding) |

---

## 4. System Architecture

```mermaid
flowchart LR
  subgraph Client["React 19 + Vite Frontend (Port 5173)"]
    UI["5 Screens: Home, Customize, Library, Folder, Import Studio"]
    Ctx["Contexts: Player, HomeLayout, Library, Toast"]
    Viz["3D & Motion: Three.js / Spline + GSAP"]
    UI --> Ctx
    UI --> Viz
  end

  subgraph Server["Node.js + Express API (Port 5000)"]
    HomeAPI["/api/home"]
    LibAPI["/api/library"]
    MediaAPI["/api/media"]
    HealthAPI["/api/health"]
  end

  subgraph Data["Persistence & External"]
    DB[("MongoDB: ete_spotify\nMediaItem, Folder, Playlist, HomeLayout")]
    Ext["iTunes Search API\n(External Tracks & Previews)"]
  end

  Ctx -->|"/api Proxy (REST JSON)"| Server
  HomeAPI --> DB
  LibAPI --> DB
  MediaAPI --> DB
  MediaAPI -->|"fetch"| Ext
```

### Project Directory Structure
```text
ETE/
├── index.html                      # HTML5 entry
├── vite.config.js                  # Vite + Tailwind + /api proxy
├── server/
│   ├── index.js                    # Express server & middleware
│   ├── config/db.js                # Mongoose MongoDB connection
│   ├── models/                     # MediaItem, Folder, Playlist, HomeLayout
│   ├── routes/                     # homeRoutes.js, libraryRoutes.js, mediaRoutes.js
│   └── seed/seedData.js            # Idempotent initial database seed
└── src/
    ├── index.css                   # CSS & Tailwind v4 theme
    ├── App.jsx                     # React Router & lazy-loaded 5 screens
    ├── services/api.js             # REST API client (homeApi, libraryApi, mediaApi)
    ├── context/                    # PlayerContext, HomeLayoutContext, LibraryContext, ToastContext
    ├── hooks/                      # useMultiSelect, useContextMenu
    └── components/
        ├── SplineShowcase.jsx      # Three.js 3D Audio Stage + Spline loader
        ├── shared/                 # AppShell, TopBar, LibrarySidebar, RightPanel, PlayerBar, ContextMenu, UndoToast
        ├── home/                   # HomeFeed, FilterChips, ShelfSection, MediaCard, CardHoverMenu
        ├── customize/              # LayoutEditor, SortableSectionRow, PresetPicker, HomePreview
        ├── library/                # LibraryManager, LibraryToolbar, FolderTree, LibraryTable, BulkActionBar
        ├── folder/                 # FolderView, FolderHeader, AddPlaylistsDialog
        └── discover/               # DiscoverStudio (External Search, Import & Analytics)
```

---

## 5. REST API Reference

### Health
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status and timestamp. |

### Home Screen Control (`/api/home`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/home` | Returns persisted `HomeLayout` (sections + active preset) and all `MediaItem` records. |
| `PUT` | `/api/home/layout` | Persists reordered sections, visibility flags, and `activePreset` to MongoDB. |
| `POST` | `/api/home/reset` | Resets `HomeLayout` back to the default 5 shelves and `all` preset. |
| `GET` | `/api/home/search?q=` | Searches media items by title, subtitle, or category. |

### Library & Folder Organization (`/api/library`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/library` | Returns all `Folder` documents and active (`deletedAt: null`) `Playlist` documents. |
| `POST` | `/api/library/folders` | Creates a new folder (`name`, `description`, `color`). |
| `PATCH` | `/api/library/folders/:id` | Renames or updates a folder's metadata. |
| `DELETE` | `/api/library/folders/:id` | Deletes a folder and moves its playlists to Root (`folderId: null`). |
| `POST` | `/api/library/folders/:id/add-playlists` | Batch-assigns `playlistIds` into the target folder. |
| `POST` | `/api/library/folders/:id/remove-playlists` | Removes `playlistIds` from the folder back to Root. |
| `POST` | `/api/library/playlists` | Creates a new playlist. |
| `PATCH` | `/api/library/playlists/:id` | Renames, pins/unpins, or moves a single playlist. |
| `POST` | `/api/library/playlists/bulk-move` | Moves multiple `playlistIds` to `targetFolderId` (returns previous mapping for Undo). |
| `POST` | `/api/library/playlists/bulk-delete` | Soft-deletes multiple playlists (`deletedAt` timestamp) for Undo support. |
| `POST` | `/api/library/playlists/restore` | Restores soft-deleted playlists when **Undo** is clicked. |

### Media, External Import & Analytics (`/api/media`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/media` | Lists media items with optional `type`, `shelfKey`, and `q` filters. |
| `POST` | `/api/media` | Inserts a custom song or podcast into MongoDB and optionally attaches it to a playlist. |
| `GET` | `/api/media/external-search?q=` | Queries the **iTunes Search API** (with offline fallback) for external tracks, artwork, and 30s `previewUrl`. |
| `POST` | `/api/media/import-external` | Batch-inserts selected external tracks into MongoDB (`MediaItem`) and assigns them to a Home shelf / playlist. |
| `DELETE` | `/api/media/:id` | Deletes a media item by ID. |
| `GET` | `/api/media/analytics` | Returns MongoDB counts (`mediaCount`, `musicCount`, `podcastCount`, `folderCount`, `playlistCount`) and average BPM/energy. |

---

## 6. Screenshots

> **Note:** Add your captured screenshots for the 5 screens below (or enable Chrome remote debugging at `chrome://inspect/#remote-debugging` to auto-capture them):
> 1. **Home (`/`)** — `docs/screenshots/01-home.png`
> 2. **Customize Home (`/customize`)** — `docs/screenshots/02-customize-home.png`
> 3. **Library Manager (`/library`)** — `docs/screenshots/03-library-manager.png`
> 4. **Folder View (`/folder/:id`)** — `docs/screenshots/04-folder-view.png`
> 5. **Import Studio (`/discover`)** — `docs/screenshots/05-import-studio.png`

