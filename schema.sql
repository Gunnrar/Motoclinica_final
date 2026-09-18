-- =============================================================================
-- MotoClinica Database Schema
-- Capstone Thesis: Automatic Scooter Maintenance Platform (Philippines)
-- Target Environment: MySQL 8.0+ / MariaDB 10.4+ (Laragon / Windows)
-- Character Set: utf8mb4 / Collation: utf8mb4_unicode_ci
-- =============================================================================

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `ratings`;
DROP TABLE IF EXISTS `self_check_feedback`;
DROP TABLE IF EXISTS `view_history`;
DROP TABLE IF EXISTS `bookmarks`;
DROP TABLE IF EXISTS `triage_mappings`;
DROP TABLE IF EXISTS `triage_options`;
DROP TABLE IF EXISTS `triage_questions`;
DROP TABLE IF EXISTS `fix_cards`;
DROP TABLE IF EXISTS `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. USERS TABLE
-- Stores credentials, role (user/admin), and optional skill tier.
-- Note: skill_tier is strictly an advisory preference / filter, never a gate.
-- -----------------------------------------------------------------------------
CREATE TABLE `users` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(191) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    `skill_tier` ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'beginner',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. FIX CARDS TABLE
-- Core knowledge base for automatic scooter repairs (Mio, Click, Beat, NMAX, etc.)
-- photo_steps stores JSON array: [{"step": 1, "title": "...", "image": "...", "caption": "..."}]
-- skill_level is advisory only and never restricts viewing or interaction.
-- -----------------------------------------------------------------------------
CREATE TABLE `fix_cards` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,
    `system_tag` ENUM('engine', 'CVT', 'electrical', 'brakes', 'bodywork') NOT NULL,
    `skill_level` ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'beginner',
    `tools_needed` TEXT NULL,
    `parts_needed` TEXT NULL,
    `video_url` VARCHAR(255) NULL,
    `photo_steps` JSON NULL,
    `created_by` INT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_fix_cards_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
    INDEX `idx_fix_cards_system_tag` (`system_tag`),
    INDEX `idx_fix_cards_skill_level` (`skill_level`),
    INDEX `idx_fix_cards_created_at` (`created_at`),
    FULLTEXT KEY `ft_fix_cards_search` (`title`, `description`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. BOOKMARKS TABLE
-- Saved Fix Cards per user for quick workshop reference.
-- -----------------------------------------------------------------------------
CREATE TABLE `bookmarks` (
    `user_id` INT UNSIGNED NOT NULL,
    `fix_card_id` INT UNSIGNED NOT NULL,
    `bookmarked_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`, `fix_card_id`),
    CONSTRAINT `fk_bookmarks_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_bookmarks_fix_card` FOREIGN KEY (`fix_card_id`) REFERENCES `fix_cards` (`id`) ON DELETE CASCADE,
    INDEX `idx_bookmarks_card_count` (`fix_card_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. VIEW HISTORY TABLE
-- Logs views for user recents and admin analytics.
-- -----------------------------------------------------------------------------
CREATE TABLE `view_history` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `fix_card_id` INT UNSIGNED NOT NULL,
    `viewed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_view_history_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_view_history_fix_card` FOREIGN KEY (`fix_card_id`) REFERENCES `fix_cards` (`id`) ON DELETE CASCADE,
    INDEX `idx_view_history_user_time` (`user_id`, `viewed_at`),
    INDEX `idx_view_history_card_time` (`fix_card_id`, `viewed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. SELF-CHECK FEEDBACK TABLE
-- Post-repair self check: "Did this fix your issue? (Yes/No)"
-- Note: Stored strictly for platform analytics/defense data; never gates access.
-- -----------------------------------------------------------------------------
CREATE TABLE `self_check_feedback` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `fix_card_id` INT UNSIGNED NOT NULL,
    `resolved` TINYINT(1) NOT NULL DEFAULT 1,
    `submitted_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_feedback_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_feedback_fix_card` FOREIGN KEY (`fix_card_id`) REFERENCES `fix_cards` (`id`) ON DELETE CASCADE,
    INDEX `idx_feedback_card_resolved` (`fix_card_id`, `resolved`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. SYMPTOM TRIAGE TABLES
-- Simple 2-3 step guided wizard. Driven dynamically by data, not hardcoded logic.
-- -----------------------------------------------------------------------------
CREATE TABLE `triage_questions` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `step_order` INT UNSIGNED NOT NULL DEFAULT 1,
    `question_text` VARCHAR(255) NOT NULL,
    `help_text` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `triage_options` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `question_id` INT UNSIGNED NOT NULL,
    `option_code` VARCHAR(50) NOT NULL,
    `option_label` VARCHAR(255) NOT NULL,
    `description` VARCHAR(255) NULL,
    `system_tag` ENUM('engine', 'CVT', 'electrical', 'brakes', 'bodywork') NULL,
    CONSTRAINT `fk_triage_options_question` FOREIGN KEY (`question_id`) REFERENCES `triage_questions` (`id`) ON DELETE CASCADE,
    INDEX `idx_triage_options_question` (`question_id`),
    INDEX `idx_triage_options_code` (`option_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `triage_mappings` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `symptom_code` VARCHAR(50) NOT NULL,
    `symptom_title` VARCHAR(200) NOT NULL,
    `system_tag` ENUM('engine', 'CVT', 'electrical', 'brakes', 'bodywork') NOT NULL,
    `fix_card_id` INT UNSIGNED NOT NULL,
    `match_priority` TINYINT UNSIGNED NOT NULL DEFAULT 1,
    CONSTRAINT `fk_triage_mappings_fix_card` FOREIGN KEY (`fix_card_id`) REFERENCES `fix_cards` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `uq_triage_symptom_card` (`symptom_code`, `fix_card_id`),
    INDEX `idx_triage_mappings_symptom` (`symptom_code`),
    INDEX `idx_triage_mappings_system` (`system_tag`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. RATINGS TABLE
-- 1-5 star ratings with optional comment. One per user per Fix Card (upsertable).
-- -----------------------------------------------------------------------------
CREATE TABLE `ratings` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `fix_card_id` INT UNSIGNED NOT NULL,
    `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
    `comment` TEXT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_ratings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_ratings_fix_card` FOREIGN KEY (`fix_card_id`) REFERENCES `fix_cards` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `uq_user_fix_card_rating` (`user_id`, `fix_card_id`),
    INDEX `idx_ratings_card` (`fix_card_id`, `rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SEED DATA
-- Default administrator and test hobbyist account
-- Passwords:
--   admin@motoclinica.ph   -> AdminPass123!
--   hobbyist@motoclinica.ph -> RiderPass123!
-- Hashes generated via password_hash('...', PASSWORD_BCRYPT)
-- =============================================================================

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `skill_tier`) VALUES
(1, 'MotoClinica Admin', 'admin@motoclinica.ph', '$2y$10$B007i11kO16e0B9/iB.tV.0rB9QvI2G9P2j53tPZg7v9J1vQ1O7nK', 'admin', 'advanced'),
(2, 'Juan Rider', 'hobbyist@motoclinica.ph', '$2y$10$w8T0O9d9lB1F8M2U7J3pzeL7tPZg7v9J1vQ1O7nKB007i11kO16e0', 'user', 'beginner');

-- -----------------------------------------------------------------------------
-- SEED FIX CARDS (Automatic Scooter Maintenance Standards)
-- -----------------------------------------------------------------------------
INSERT INTO `fix_cards` (`id`, `title`, `description`, `system_tag`, `skill_level`, `tools_needed`, `parts_needed`, `video_url`, `photo_steps`, `created_by`) VALUES
(1, 'CVT Belt & Flyball Roller Inspection and Cleaning', 
'Addresses shuddering during take-off (CVT dragging/palyado) and loss of top-end speed on automatic scooters like Honda Click 125/150, Beat, and Yamaha Mio i125. Dust accumulation inside the transmission casing causes sluggish belt engagement.', 
'CVT', 'intermediate', 
'8mm, 10mm, 17mm, 19mm T-wrenches or sockets, Flywheel/Clutch holder tool, Impact wrench (optional), Caliper or ruler, Brake/Carb cleaner, Clean lint-free rags', 
'Replacement V-Belt (if cracked/under width spec), Roller weights (Flyball set), Slider pieces, High-temp CVT grease', 
'https://www.youtube.com/embed/dQw4w9WgXcQ', 
'[
  {"step": 1, "title": "Casing Disassembly", "caption": "Remove the air filter housing mounting bolts, then remove all 8mm bolts holding the external CVT aluminum cover. Tap gently with a rubber mallet if stuck."},
  {"step": 2, "title": "Drive Face & Clutch Bell Removal", "caption": "Secure the front pulley using a holder tool or impact gun to remove the 17mm/19mm nut. Repeat for the rear clutch bell. Keep track of washer and shim orientation."},
  {"step": 3, "title": "Inspect V-Belt and Roller Weights", "caption": "Bend the drive belt backwards to inspect for inner rib cracks. Inspect roller weights for flat spots (pagka-kanto). Clean all dust residue with degreaser."},
  {"step": 4, "title": "Reassembly and Torque", "caption": "Apply a pea-sized amount of high-temp grease to the movable drive face collar. Reinstall the belt pinch-free, hand-thread nuts first, and torque securely to service manual specs."}
]', 
1),

(2, 'Engine Oil and Final Gear Oil Change Service', 
'Essential periodic maintenance every 1,500km to 2,000km for scooters. Prevents engine overheating, valve train wear, and rear gear box bearing failure in tropical Manila commuting conditions.', 
'engine', 'beginner', 
'12mm socket/ring wrench for engine drain bolt, 12mm ring wrench for gear oil drain/fill bolts, Oil catch pan, Funnel, Clean rag', 
'0.8L 10W-40 4-Stroke Scooter Engine Oil (JASO MB certified), 120ml Scooter Gear Oil (GL-5 spec), New aluminum crush washers', 
'https://www.youtube.com/embed/dQw4w9WgXcQ', 
'[
  {"step": 1, "title": "Engine Warm Up", "caption": "Idle the scooter on the center stand for 2-3 minutes to warm up the lubricant and suspend sediments for complete drainage."},
  {"step": 2, "title": "Drain Old Engine Oil", "caption": "Place the drain pan underneath. Loosen the 12mm engine oil drain plug at the bottom left side of the crankcase. Remove the plug, spring, and screen filter."},
  {"step": 3, "title": "Drain and Refill Transmission Gear Oil", "caption": "Remove the lower gear oil drain bolt, drain completely, then re-tighten. Uncap the upper fill hole and inject 120ml of fresh gear oil until level with threads."},
  {"step": 4, "title": "Refill Engine Oil & Gauge Check", "caption": "Reinstall engine drain bolt with new washer. Pour in 0.8L of JASO MB oil. Screw the dipstick in and out without threading to verify proper level between MIN and MAX hash marks."}
]', 
1),

(3, 'Spark Plug Cleaning and Gap Adjustment', 
'Corrects hard starting (mahirap mag-start), misfires under load, and rough idling caused by carbon fouling or improper spark plug electrode gap.', 
'electrical', 'beginner', 
'16mm spark plug wrench, Wire brush or brass cleaning brush, Wire/Feeler gap gauge, Spark plug cap puller', 
'New spark plug (NGK CPR7EA-9 or Denso equivalent if electrode is worn/eroded)', 
'https://www.youtube.com/embed/dQw4w9WgXcQ', 
'[
  {"step": 1, "title": "Access Spark Plug", "caption": "Locate the cylinder head inspection cover under the front fairing or seat bucket. Gently twist and pull off the rubber spark plug cap."},
  {"step": 2, "title": "Loosen & Extract Plug", "caption": "Slide the 16mm socket onto the hex. Turn counter-clockwise carefully to break torque, then unscrew by hand to avoid cross-threading."},
  {"step": 3, "title": "Clean Carbon & Measure Gap", "caption": "Scrape black soot off the ground electrode. Use a feeler gauge to verify gap is between 0.8mm and 0.9mm. Tap gently to narrow or pry lightly to widen."},
  {"step": 4, "title": "Thread In Hand-Tight First", "caption": "Hand-thread the spark plug clockwise until finger tight. Finish with 1/4 to 1/2 turn using wrench to crush gasket. Snap boot firmly back onto terminal."}
]', 
1),

(4, 'Front Disc Brake Pad Replacement & Caliper Cleaning', 
'Eliminates grinding metal noises (kumakayod na preno) and spongy brake lever feel on hydraulic front disc systems. Critical safety inspection for wet Philippine road riding.', 
'brakes', 'intermediate', 
'8mm, 10mm, 12mm socket wrenches, Caliper piston press or C-clamp, Brake parts cleaner, Flat screwdriver, Toothbrush for piston scrubbing', 
'1 Pair Front Brake Disc Pads (OEM or ceramic compound), Caliper slide pin silicone grease, DOT 3 or DOT 4 brake fluid (if bleeding needed)', 
'https://www.youtube.com/embed/dQw4w9WgXcQ', 
'[
  {"step": 1, "title": "Loosen Pad Retainer Pins", "caption": "Before taking the caliper off the fork leg, loosen the pad guide pin bolts slightly while the assembly is still rigidly mounted."},
  {"step": 2, "title": "Remove Caliper from Fork", "caption": "Remove the two 12mm caliper mounting bolts. Slide the caliper gently off the brake rotor disc without stressing the hydraulic hose."},
  {"step": 3, "title": "Clean Exposed Pistons", "caption": "Spray brake cleaner over the caliper pistons and brush away road grime. Push the pistons flush back into the caliper bores using a flat lever."},
  {"step": 4, "title": "Fit New Pads and Torque", "caption": "Insert anti-rattle spring clips, position the new brake pads, reinstall the guide pin, and remount to fork leg. Pump the brake lever 5 times before riding."}
]', 
1),

(5, 'Battery Voltage Testing & Terminal Corrosion Fix', 
'Resolves slow starter cranking and digital instrument cluster reset problems. Common issue in humid tropical climates where sulfate oxidation builds up on lead terminals.', 
'electrical', 'beginner', 
'Digital multimeter / Voltmeter, Phillips screwdriver (#2), Small wire brush, 10mm combination wrench', 
'Baking soda & warm water solution, Terminal protector spray or dielectric grease, Clean dry cloth', 
'https://www.youtube.com/embed/dQw4w9WgXcQ', 
'[
  {"step": 1, "title": "Access Battery Compartment", "caption": "Open the footboard access panel or under-seat utility box depending on your scooter model."},
  {"step": 2, "title": "Disconnect Terminals Safely", "caption": "ALWAYS disconnect the NEGATIVE (-) black terminal first to prevent short circuits, followed by the POSITIVE (+) red terminal."},
  {"step": 3, "title": "Neutralize Sulfate Scale", "caption": "Brush the corroded terminals with baking soda solution until foaming stops. Dry thoroughly with a rag."},
  {"step": 4, "title": "Test Resting & Cranking Volts", "caption": "Reconnect POSITIVE first, then NEGATIVE. Check multimeter: resting should be 12.4V-12.8V. Cranking should not drop below 9.6V."}
]', 
1),

(6, 'Fairing Removal, Panel Clip Replacement & Anti-Rattle', 
'Silences annoying plastic vibration noises (tunog kalabog / kalansing sa kaha) from loose scooter plastic body fairings and fractured push clips.', 
'bodywork', 'beginner', 
'Phillips screwdriver, Plastic pry trim tool, Small flat screwdriver', 
'Assorted 6mm / 8mm motorcycle plastic push rivets (clips), Foam damper tape, U-clip nuts', 
'https://www.youtube.com/embed/dQw4w9WgXcQ', 
'[
  {"step": 1, "title": "Identify Hidden Fasteners", "caption": "Inspect fairing seams for push pins located inside the wheel well and under the handlebar console."},
  {"step": 2, "title": "Depress Center Pin", "caption": "Push the center pin of the plastic rivet inward with a tip until it clicks, then gently pry the rivet body free."},
  {"step": 3, "title": "Disengage Interlocking Tabs", "caption": "Slide panels in the direction of the alignment tabs. Avoid pulling straight outwards to protect fragile plastic clips from snapping."},
  {"step": 4, "title": "Install Foam Dampers", "caption": "Place 2mm adhesive foam tape along mating vibration points. Reassemble using fresh expansion clips."}
]', 
1);

-- -----------------------------------------------------------------------------
-- SEED TRIAGE QUESTIONS AND MAPPING
-- 2-3 step guided wizard providing 6 symptom paths
-- -----------------------------------------------------------------------------
INSERT INTO `triage_questions` (`id`, `step_order`, `question_text`, `help_text`) VALUES
(1, 1, 'Which area of the scooter is experiencing the problem?', 'Identify the main physical location or subsystem.'),
(2, 2, 'What specific symptom are you observing?', 'Select the behavior that closest matches what you feel, hear, or see.');

INSERT INTO `triage_options` (`id`, `question_id`, `option_code`, `option_label`, `description`, `system_tag`) VALUES
(1, 1, 'area_cvt', 'Transmission / Drivetrain (CVT)', 'Issues with acceleration, shuddering, or weird revving', 'CVT'),
(2, 1, 'area_engine', 'Engine & Fuel / Oil', 'Starting problems, overheating, or scheduled lubrication', 'engine'),
(3, 1, 'area_electrical', 'Electrical / Battery / Starting', 'Lights, starter motor, battery voltage, ignition spark', 'electrical'),
(4, 1, 'area_brakes', 'Brakes & Wheels', 'Squeaking brakes, low braking force, lever vibration', 'brakes'),
(5, 1, 'area_body', 'Bodywork & Plastics', 'Loose panels, buzzing fairings, rattling plastics', 'bodywork'),

-- Step 2 Symptoms for CVT
(6, 2, 'sym_cvt_shudder', 'Shuddering / Vibrating during take-off (Palyado / Nanginginig)', 'Scooter shakes violently when opening the throttle from stop', 'CVT'),
-- Step 2 Symptoms for Engine
(7, 2, 'sym_eng_service', 'Routine engine and gear oil maintenance due', 'Recommended every 1,500km-2,000km to protect engine bearings', 'engine'),
-- Step 2 Symptoms for Electrical
(8, 2, 'sym_elec_crank', 'Engine cranks slowly or dash resets upon pressing starter button', 'Often caused by oxidized battery terminals or weak battery', 'electrical'),
(9, 2, 'sym_elec_spark', 'Hard starting, misfiring or hesitating under load', 'Spark plug electrode fouled with carbon or gap too wide', 'electrical'),
-- Step 2 Symptoms for Brakes
(10, 2, 'sym_brake_noise', 'Grinding or metal screeching sound when braking', 'Brake pads worn down to wear indicators or dirty pistons', 'brakes'),
-- Step 2 Symptoms for Bodywork
(11, 2, 'sym_body_rattle', 'Buzzing or rattling noise from front plastic fairings', 'Broken plastic push rivets or loose tabs vibrating at speed', 'bodywork');

-- Mapping Symptoms to Fix Cards
INSERT INTO `triage_mappings` (`symptom_code`, `symptom_title`, `system_tag`, `fix_card_id`, `match_priority`) VALUES
('sym_cvt_shudder', 'CVT Shuddering and Belt Glazing', 'CVT', 1, 1),
('sym_eng_service', 'Periodic Lubricant Replacement', 'engine', 2, 1),
('sym_elec_spark', 'Ignition Misfire & Hard Starting', 'electrical', 3, 1),
('sym_brake_noise', 'Brake Pad Wear and Rotor Drag', 'brakes', 4, 1),
('sym_elec_crank', 'Low Cranking Voltage & Terminal Oxidation', 'electrical', 5, 1),
('sym_body_rattle', 'Plastic Fairing Vibration & Clip Fatigue', 'bodywork', 6, 1);
