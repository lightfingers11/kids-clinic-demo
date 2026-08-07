/* Sunshine Kids Pediatrics — small bits of page behavior */

(function () {
  'use strict';

  // Mobile nav toggle
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close the menu after tapping a link
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Close on Escape
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Keep the footer copyright year current
  var year = document.getElementById('year');
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Placeholder handler for the demo's booking buttons
  document.querySelectorAll('a.btn-primary').forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      window.alert('Demo site — the appointment booking form is not wired up yet.');
    });
  });

  // Placeholder handler for the not-yet-real document downloads
  document.querySelectorAll('.doc-list a').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      window.alert('Demo site — this form is a placeholder and has no file behind it.');
    });
  });
})();
