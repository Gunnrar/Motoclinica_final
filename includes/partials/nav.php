<?php
/**
 * MotoClinica - Shared Semantic Navigation Partial
 * 
 * Includes brand link, primary navigation links, and separated authentication actions.
 * No emojis or decorative bullet icons are used anywhere in accordance with design guidelines.
 */

declare(strict_types=1);

$userLoggedIn = isAuthenticated();
$userIsAdmin = isAdmin();
$activeNav = $activeNav ?? '';
?>
<header class="site-header">
  <div class="container">
    <nav class="nav-bar" aria-label="Primary Navigation">
      <a href="/index.php" class="brand-link" id="brand-home-link">
        <span class="brand-title">MotoClinica</span>
        <span class="brand-tag">PH</span>
      </a>

      <ul class="nav-links">
        <li>
          <a href="/fixcards/index.php" class="nav-link <?= $activeNav === 'fixcards' ? 'active' : '' ?>" id="nav-fixcards-link">
            Browse Fix Cards
          </a>
        </li>
        <li>
          <a href="/triage/index.php" class="nav-link <?= $activeNav === 'triage' ? 'active' : '' ?>" id="nav-triage-link">
            Symptom Triage
          </a>
        </li>
        <?php if ($userLoggedIn): ?>
          <li>
            <a href="/profile/bookmarks.php" class="nav-link <?= $activeNav === 'bookmarks' ? 'active' : '' ?>" id="nav-bookmarks-link">
              Bookmarks
            </a>
          </li>
          <li>
            <a href="/profile/history.php" class="nav-link <?= $activeNav === 'history' ? 'active' : '' ?>" id="nav-history-link">
              View History
            </a>
          </li>
        <?php endif; ?>
        <?php if ($userIsAdmin): ?>
          <li>
            <a href="/admin/index.php" class="nav-link <?= $activeNav === 'admin' ? 'active' : '' ?>" id="nav-admin-link">
              Admin
            </a>
          </li>
        <?php endif; ?>
      </ul>

      <ul class="auth-actions">
        <?php if ($userLoggedIn): ?>
          <li>
            <a href="/profile/index.php" class="nav-link" id="nav-profile-link">
              Profile
            </a>
          </li>
          <li>
            <a href="/auth/logout.php" class="btn btn-secondary" id="nav-logout-btn">
              Log Out
            </a>
          </li>
        <?php else: ?>
          <li>
            <a href="/auth/login.php" class="nav-link" id="nav-login-link">
              Log In
            </a>
          </li>
          <li>
            <a href="/auth/register.php" class="btn btn-primary" id="nav-register-btn">
              Register
            </a>
          </li>
        <?php endif; ?>
      </ul>
    </nav>
  </div>
</header>
