/**
 * MotoClinica - Client Script & Workshop Interactive Helpers
 */

document.addEventListener('DOMContentLoaded', () => {
  // Video and Photo-Step Toggle Handler (remembering user preference)
  const formatToggles = document.querySelectorAll('[data-format-toggle]');
  const videoPanel = document.getElementById('view-format-video');
  const photoPanel = document.getElementById('view-format-photo');

  if (formatToggles.length > 0 && videoPanel && photoPanel) {
    const savedFormat = localStorage.getItem('motoclinica_format_pref') || 'photo';

    function setFormat(format) {
      if (format === 'video') {
        videoPanel.style.display = 'block';
        photoPanel.style.display = 'none';
      } else {
        videoPanel.style.display = 'none';
        photoPanel.style.display = 'block';
      }

      formatToggles.forEach(btn => {
        if (btn.getAttribute('data-format-toggle') === format) {
          btn.classList.add('btn-primary');
          btn.classList.remove('btn-outline');
        } else {
          btn.classList.remove('btn-primary');
          btn.classList.add('btn-outline');
        }
      });

      localStorage.setItem('motoclinica_format_pref', format);
    }

    setFormat(savedFormat);

    formatToggles.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetFormat = btn.getAttribute('data-format-toggle');
        setFormat(targetFormat);
      });
    });
  }
});
