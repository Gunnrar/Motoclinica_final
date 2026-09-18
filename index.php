<?php
/**
 * MotoClinica - Public Landing Page (Phase 8 View)
 * 
 * Displays platform overview, core Fix Card technical framework,
 * non-gating skill tier explanation, and calls to action.
 */

declare(strict_types=1);

require_once __DIR__ . '/includes/helpers.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'MotoClinica - Technical Platform for Automatic Scooter Maintenance';
$activeNav = 'home';

require_once __DIR__ . '/includes/partials/header.php';
?>

<!-- Hero Section -->
<section style="margin-bottom: var(--space-16); border-bottom: 1px solid var(--color-border); padding-bottom: var(--space-12);">
  <div style="max-width: 800px;">
    <span class="badge badge-tag" style="margin-bottom: var(--space-3);">Academic Capstone Thesis Platform</span>
    <h1 style="font-size: var(--text-4xl); letter-spacing: -0.03em; margin-bottom: var(--space-4);">
      Precision Workshop Guides for Philippine Scooter Hobbyists
    </h1>
    <p style="font-size: var(--text-lg); line-height: 1.7; color: var(--color-text-muted); margin-bottom: var(--space-6);">
      MotoClinica is an open technical reference for riders and DIY mechanics servicing modern automatic scooters (Honda Click, Beat, PCX, Yamaha Mio, NMAX, Aerox). From CVT transmission servicing to electrical diagnostics, get verified step-by-step procedures calibrated for Philippine road and climate conditions.
    </p>
    <div style="display: flex; flex-wrap: wrap; gap: var(--space-3);">
      <a href="/fixcards/index.php" class="btn btn-primary" id="hero-browse-btn">Browse Fix Cards</a>
      <a href="/triage/index.php" class="btn btn-outline" id="hero-triage-btn">Diagnose a Symptom</a>
      <?php if (!isAuthenticated()): ?>
        <a href="/auth/register.php" class="btn btn-secondary" id="hero-register-btn">Create Free Account</a>
      <?php endif; ?>
    </div>
  </div>
</section>

<!-- Fix Card Methodology Section -->
<section style="margin-bottom: var(--space-16);">
  <div style="margin-bottom: var(--space-8);">
    <span class="badge badge-tag" style="margin-bottom: var(--space-2);">Methodology</span>
    <h2>The Fix Card Structure</h2>
    <p>Every maintenance procedure in MotoClinica follows an standardized repair manifest designed for practical workshop use.</p>
  </div>

  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-6);">
    <div class="card" id="feature-card-tools">
      <h3 style="font-size: var(--text-lg);">Tools & Consumables First</h3>
      <p style="margin-bottom: 0;">Exact socket sizes (8mm, 10mm, 17mm), pullers, torque values, and oil certifications (JASO MB) are explicitly specified before beginning teardown.</p>
    </div>

    <div class="card" id="feature-card-dual-format">
      <h3 style="font-size: var(--text-lg);">Dual Format Teardowns</h3>
      <p style="margin-bottom: 0;">Switch effortlessly between timecoded video demonstration and step-by-step macro photo cards. Your preference is remembered across sessions.</p>
    </div>

    <div class="card" id="feature-card-triage">
      <h3 style="font-size: var(--text-lg);">Dynamic Symptom Triage</h3>
      <p style="margin-bottom: 0;">Experience take-off shuddering (palyado) or cold-start misfires? Narrow down mechanical subsystems in 2 quick clicks without wading through dense service manuals.</p>
    </div>
  </div>
</section>

<!-- Skill Tiers: Advisory Only, Never Gated -->
<section style="margin-bottom: var(--space-16); background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: var(--space-8);">
  <div style="max-width: 760px;">
    <span class="badge badge-tag" style="margin-bottom: var(--space-2);">User Experience Policy</span>
    <h2>Advisory Skill Tiers, Zero Gated Content</h2>
    <p>
      At MotoClinica, skill ratings (<span class="badge badge-beginner">Beginner</span>, <span class="badge badge-intermediate">Intermediate</span>, <span class="badge badge-advanced">Advanced</span>) serve as transparent workshop cautions rather than artificial permissions.
    </p>
    <p style="margin-bottom: var(--space-6);">
      Whether you just bought your first scooter or have rebuilt five engines, every guide is 100% accessible to all registered riders. Complex tasks provide safety reminders and specialized tool checklists so you can plan repairs responsibly.
    </p>

    <div style="display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-bg);">
        <strong style="display: block; color: var(--color-text-main);">Beginner Tier</strong>
        <span style="font-size: var(--text-sm); color: var(--color-text-muted);">Routine oil drains, spark plug inspection, battery terminal descaling, air cleaner element swap.</span>
      </div>
      <div style="padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-bg);">
        <strong style="display: block; color: var(--color-text-main);">Intermediate Tier</strong>
        <span style="font-size: var(--text-sm); color: var(--color-text-muted);">CVT pulley disassembly, flyball roller replacement, hydraulic brake caliper service and pad change.</span>
      </div>
      <div style="padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-bg);">
        <strong style="display: block; color: var(--color-text-main);">Advanced Tier</strong>
        <span style="font-size: var(--text-sm); color: var(--color-text-muted);">Valve clearance tappet adjustment, fuel injector ultrasonic cleaning, stator and wiring loom diagnostics.</span>
      </div>
    </div>
  </div>
</section>

<!-- Call to Action -->
<section style="text-align: center; padding: var(--space-12) 0;">
  <h2 style="margin-bottom: var(--space-3);">Ready to Service Your Scooter?</h2>
  <p style="margin-left: auto; margin-right: auto; margin-bottom: var(--space-6);">
    Join fellow commuter hobbyists, save workshop guides to your personal profile, and contribute repair feedback.
  </p>
  <div style="display: inline-flex; gap: var(--space-3);">
    <a href="/fixcards/index.php" class="btn btn-outline" id="cta-browse-btn">Explore Library</a>
    <?php if (!isAuthenticated()): ?>
      <a href="/auth/register.php" class="btn btn-primary" id="cta-register-btn">Register Free</a>
    <?php endif; ?>
  </div>
</section>

<?php require_once __DIR__ . '/includes/partials/footer.php'; ?>
