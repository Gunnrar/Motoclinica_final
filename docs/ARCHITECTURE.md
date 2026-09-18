# MotoClinica Architecture & Engineering Reference
*Capstone Thesis Web Platform for Automatic Scooter Maintenance Hobbyists in the Philippines*

---

## 1. System Overview & Technology Stack
- **Target Platform**: Laragon (Windows Apache/Nginx + MySQL/MariaDB + PHP 8.1+)
- **Backend**: Native PHP with strict Prepared Statements via PDO singleton (`/config/db.php`)
- **Database**: MySQL 8.0+ / MariaDB 10.4+ (`schema.sql`) with relational constraints, foreign keys, and indexes
- **Frontend**: Mobile-first responsive HTML5, CSS3 (`/assets/css/main.css`), vanilla JavaScript (`/assets/js/main.js`)
- **Target Audience**: Everyday commuter scooter riders and DIY maintenance enthusiasts in the Philippines (e.g. Honda Click 125/150, Beat, Yamaha Mio i125, NMAX, Aerox)

---

## 2. Directory Structure & Separation of Concerns
```text
/
├── config/
│   └── db.php                  # Shared PDO singleton connection & environment constants
├── models/
│   ├── User.php                # Authentication, user queries, profile updates
│   ├── FixCard.php             # Core repair guides CRUD, search, and filtering
│   ├── Bookmark.php            # User bookmark storage and query operations
│   ├── ViewHistory.php         # User viewing log and card view metrics
│   ├── Feedback.php            # Yes/No repair self-check resolution logging
│   ├── Rating.php              # 1-5 star ratings and reviews per fix card
│   └── Triage.php              # Guided symptom wizard question & mapping queries
├── includes/
│   ├── auth.php                # Authentication session guards (require_login, require_admin)
│   ├── helpers.php             # XSS sanitization (e()), CSRF token validation, formatting
│   └── partials/
│       ├── header.php          # Shared HTML <head>, meta, style links
│       ├── nav.php             # Editorial semantic <nav>, responsive drawer, auth actions
│       └── footer.php          # Shared footer, academic capstone disclaimer, scripts
├── auth/
│   ├── login.php               # Login form processing & authentication
│   ├── register.php            # New hobbyist registration (default 'user' role)
│   └── logout.php              # Session termination & flash redirect
├── fixcards/
│   ├── index.php               # Public Fix Card library, search, and system/skill filters
│   └── view.php                # Single Fix Card guide, video/step toggle, ratings, self-check
├── triage/
│   └── index.php               # Dynamic 2-3 step symptom triage wizard
├── profile/
│   ├── index.php               # Profile overview and skill tier preference update
│   ├── bookmarks.php           # User's saved workshop fix cards
│   └── history.php             # Recently viewed fix cards
├── admin/
│   ├── index.php               # Admin overview & system health dashboard
│   ├── fixcards.php            # Admin Fix Card CRUD management table (paginated)
│   ├── fixcard_create.php      # New Fix Card form with dynamic photo step builder
│   ├── fixcard_edit.php        # Edit existing Fix Card & photo steps
│   ├── fixcard_delete.php      # Safe deletion handler with integrity enforcement
│   └── analytics.php           # Aggregated repair metrics, view/bookmark rankings
├── assets/
│   ├── css/
│   │   └── main.css            # Editorial design system, typography scale, CSS variables
│   └── js/
│       └── main.js             # Mobile nav drawer, photo/video switchers, step dynamic form
├── uploads/                    # Local storage for workshop step photos and manuals
├── schema.sql                  # Canonical MySQL schema and seed data
└── docs/
    └── ARCHITECTURE.md         # This technical specification
```

---

## 3. Database Entity Architecture (Phase 1)

### `users`
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `name` (VARCHAR(100), NOT NULL)
- `email` (VARCHAR(191), UNIQUE, NOT NULL)
- `password_hash` (VARCHAR(255), NOT NULL)
- `role` (ENUM('user', 'admin'), NOT NULL DEFAULT 'user')
- `skill_tier` (ENUM('beginner', 'intermediate', 'advanced'), DEFAULT 'beginner')
- `created_at` (TIMESTAMP)

### `fix_cards`
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `title` (VARCHAR(200), NOT NULL)
- `description` (TEXT, NOT NULL)
- `system_tag` (ENUM('engine', 'CVT', 'electrical', 'brakes', 'bodywork'), NOT NULL)
- `skill_level` (ENUM('beginner', 'intermediate', 'advanced'), DEFAULT 'beginner')
- `tools_needed` (TEXT, NULL)
- `parts_needed` (TEXT, NULL)
- `video_url` (VARCHAR(255), NULL)
- `photo_steps` (JSON, NULL)
- `created_by` (INT UNSIGNED, FK -> users.id)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### `bookmarks`
- `user_id` (INT UNSIGNED, FK -> users.id, PK)
- `fix_card_id` (INT UNSIGNED, FK -> fix_cards.id, PK)
- `bookmarked_at` (TIMESTAMP)

### `view_history`
- `id` (BIGINT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (INT UNSIGNED, FK -> users.id)
- `fix_card_id` (INT UNSIGNED, FK -> fix_cards.id)
- `viewed_at` (TIMESTAMP)

### `self_check_feedback`
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (INT UNSIGNED, FK -> users.id)
- `fix_card_id` (INT UNSIGNED, FK -> fix_cards.id)
- `resolved` (TINYINT(1), NOT NULL)
- `submitted_at` (TIMESTAMP)

### `triage_questions`, `triage_options`, `triage_mappings`
- Guided symptom decision tables linking observed symptoms to fix card guides.

### `ratings`
- `id` (INT UNSIGNED, PK, AUTO_INCREMENT)
- `user_id` (INT UNSIGNED, FK -> users.id)
- `fix_card_id` (INT UNSIGNED, FK -> fix_cards.id)
- `rating` (TINYINT UNSIGNED, 1-5)
- `comment` (TEXT, NULL)
- `created_at` (TIMESTAMP)
- UNIQUE (`user_id`, `fix_card_id`)

---

## 4. Phase 1 Review & Structural Observations
1. **Skill Tier as Non-Gating Metadata**:
   `skill_tier` and `skill_level` are implemented strictly as advisory filters. No query or guard blocks a `beginner` user from accessing an `advanced` or `intermediate` Fix Card. Instead, an advisory workshop caution banner is displayed.
2. **Cascade vs. Soft-Delete Recommendation**:
   - `bookmarks`, `view_history`, and `ratings` are tied directly to fix card existence with `ON DELETE CASCADE`.
   - In production thesis defense analysis, `fix_cards` deletion can alternatively use soft deletion (`deleted_at TIMESTAMP NULL`) so historical analytical metrics (e.g. historical resolution feedback) remain intact without dangling references.
3. **Prepared Statements & Error Masking**:
   All database access queries are parameterized with zero concatenated variables. Database errors are caught and logged to `/logs/db_errors.log` while presenting safe, user-friendly messages.

---

## 5. Core Configuration (`/config/db.php`)
- **Singleton Pattern**: `Database::getConnection()` maintains a single, reusable `PDO` instance throughout the request lifecycle.
- **Global Helper**: `getDbConnection()` provides straightforward access for all models in `/models/`.
- **Error Logging**: Catches `PDOException`, writes timestamped logs to `/logs/db_errors.log`, and returns a masked HTTP 500 error page with no leaked database credentials or SQL syntax.
- **Security & Prepared Statements**: Enforces `PDO::ATTR_EMULATE_PREPARES => false` and `PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION`.
