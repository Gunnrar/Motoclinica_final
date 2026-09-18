<?php
/**
 * MotoClinica - Shared HTML Head and Page Header Partial
 * 
 * Included across all views to enforce consistent meta tags, typography, and styles.
 */

declare(strict_types=1);

if (!isset($pageTitle)) {
    $pageTitle = 'MotoClinica - Scooter Maintenance Platform';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($pageTitle) ?></title>
  <meta name="description" content="Automatic scooter maintenance platform for hobbyists in the Philippines.">
  <link rel="stylesheet" href="/assets/css/main.css">
</head>
<body>
<?php require_once __DIR__ . '/nav.php'; ?>

<main class="site-main">
  <div class="container">
    <?php
    $flash = getFlashMessage();
    if ($flash):
    ?>
      <div class="alert alert-<?= e($flash['type']) ?>" role="alert">
        <?= e($flash['message']) ?>
      </div>
    <?php endif; ?>
