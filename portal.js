/* ==========================================================================
   Sunshine Kids Pediatrics — Patient Portal demo
   --------------------------------------------------------------------------
   DEMO ONLY. The credentials below are hard-coded in the browser, so this is
   a mock-up of a login flow, not real authentication. All patient data is
   fictional. Real portals authenticate on a server over HTTPS and never ship
   credentials to the client.
   ========================================================================== */

(function () {
  'use strict';

  var DEMO_USER = 'demo';
  var DEMO_PASS = 'demo123';
  var AUTH_KEY = 'skpDemoSignedIn';
  var FLASH_KEY = 'skpDemoFlash';

  /* --- Chart tokens ------------------------------------------------------
     Series colors are deeper than the site's sky/coral: these clear 3:1
     contrast on a white card, which the lighter brand tints do not. */
  var TOKENS = {
    height:    '#0A82B8',
    weight:    '#D9481F',
    reference: '#A79C8D',
    grid:      '#EFE7DA',
    axis:      '#DCD2C4',
    ink:       '#3D2E1F',
    inkSoft:   '#6B5947',
    surface:   '#FFFFFF'
  };

  /* Sample growth data — fictional patient, roughly 60th percentile girl. */
  var GROWTH = {
    labels:       ['Age 3', 'Age 4', 'Age 5', 'Age 6', 'Age 7'],
    height:       [38.2, 41.0, 43.8, 46.4, 48.9],
    heightMedian: [37.5, 40.3, 42.9, 45.6, 48.1],
    weight:       [31.5, 35.8, 40.5, 45.5, 51.2],
    weightMedian: [30.8, 34.9, 39.5, 44.1, 49.6]
  };

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     Login page
     ====================================================================== */

  function initLogin() {
    var form = document.getElementById('login-form');
    if (!form) { return; }

    var error = document.getElementById('login-error');
    var flash = document.getElementById('auth-flash');

    // Show a one-time notice handed over from logout / the dashboard guard
    var message = sessionStorage.getItem(FLASH_KEY);
    if (message && flash) {
      flash.textContent = message;
      flash.hidden = false;
      sessionStorage.removeItem(FLASH_KEY);
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var username = document.getElementById('username').value.trim();
      var password = document.getElementById('password').value;

      if (username.toLowerCase() === DEMO_USER && password === DEMO_PASS) {
        sessionStorage.setItem(AUTH_KEY, 'yes');
        window.location.href = 'patient-dashboard.html';
        return;
      }

      var reason = (!username || !password)
        ? 'Please enter both a username and a password.'
        : 'That username and password don’t match. Try demo / demo123.';

      error.textContent = reason;
      error.hidden = false;
      form.classList.add('has-error');

      document.getElementById('password').value = '';
      document.getElementById(username ? 'password' : 'username').focus();
    });

    // Clear the error as soon as the visitor starts correcting it
    form.addEventListener('input', function () {
      if (!error.hidden) {
        error.hidden = true;
        form.classList.remove('has-error');
      }
    });
  }

  /* ======================================================================
     Dashboard
     ====================================================================== */

  function initDashboard() {
    var logoutBtn = document.getElementById('logout-btn');
    if (!logoutBtn) { return; }

    // Gate the dashboard behind the demo sign-in
    if (sessionStorage.getItem(AUTH_KEY) !== 'yes') {
      sessionStorage.setItem(FLASH_KEY, 'Please sign in to view the portal demo.');
      window.location.replace('patient-portal-login.html');
      return;
    }

    logoutBtn.addEventListener('click', function () {
      sessionStorage.removeItem(AUTH_KEY);
      sessionStorage.setItem(FLASH_KEY, 'You have been logged out.');
      window.location.href = 'patient-portal-login.html';
    });

    initPayNow();
    initTableToggle();
    initCharts();
  }

  /* --- Billing: fake payment -------------------------------------------- */

  function initPayNow() {
    var payBtn = document.getElementById('pay-btn');
    if (!payBtn) { return; }

    payBtn.addEventListener('click', function () {
      var message = document.getElementById('pay-message');
      var amount = document.getElementById('balance-amount');
      var due = document.getElementById('balance-due');

      message.textContent = 'Payment successful (demo)';
      message.hidden = false;

      amount.textContent = '$0.00';
      amount.classList.add('is-paid');
      due.textContent = 'Paid in full — thank you!';

      payBtn.disabled = true;
      payBtn.textContent = 'Paid';
    });
  }

  /* --- Table view twin for the charts ----------------------------------- */

  function initTableToggle() {
    var toggle = document.getElementById('table-toggle');
    var table = document.getElementById('growth-table');
    if (!toggle || !table) { return; }

    toggle.addEventListener('click', function () {
      var isOpen = table.hidden;
      table.hidden = !isOpen;
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.textContent = isOpen ? 'Hide data table' : 'Show data table';
    });
  }

  /* --- Growth charts ---------------------------------------------------- */

  function initCharts() {
    var heightCanvas = document.getElementById('height-chart');
    if (!heightCanvas) { return; }

    // The CDN may be unreachable when opening the file offline
    if (typeof window.Chart === 'undefined') {
      var fallback = document.getElementById('chart-fallback');
      if (fallback) { fallback.hidden = false; }
      document.querySelectorAll('.chart-card').forEach(function (card) {
        card.classList.add('chart-unavailable');
      });
      return;
    }

    Chart.defaults.font.family =
      '"Nunito", "Segoe UI", "Trebuchet MS", system-ui, sans-serif';
    Chart.defaults.font.size = 13;
    Chart.defaults.color = TOKENS.inkSoft;

    new Chart(heightCanvas, chartConfig({
      series: GROWTH.height,
      median: GROWTH.heightMedian,
      color: TOKENS.height,
      unit: 'in',
      seriesLabel: 'Emma’s height',
      axisLabel: 'Height (inches)'
    }));

    new Chart(document.getElementById('weight-chart'), chartConfig({
      series: GROWTH.weight,
      median: GROWTH.weightMedian,
      color: TOKENS.weight,
      unit: 'lb',
      seriesLabel: 'Emma’s weight',
      axisLabel: 'Weight (pounds)'
    }));
  }

  /* Draws the hover crosshair behind the marks */
  var crosshair = {
    id: 'crosshair',
    beforeDatasetsDraw: function (chart) {
      var active = chart.getActiveElements();
      if (!active.length) { return; }

      var ctx = chart.ctx;
      var x = active[0].element.x;
      var area = chart.chartArea;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, area.top);
      ctx.lineTo(x, area.bottom);
      ctx.lineWidth = 1;
      ctx.strokeStyle = TOKENS.axis;
      ctx.stroke();
      ctx.restore();
    }
  };

  function chartConfig(opts) {
    return {
      type: 'line',
      plugins: [crosshair],
      data: {
        labels: GROWTH.labels,
        datasets: [
          {
            label: opts.seriesLabel,
            data: opts.series,
            borderColor: opts.color,
            backgroundColor: opts.color,
            borderWidth: 2,
            borderCapStyle: 'round',
            borderJoinStyle: 'round',
            tension: 0.3,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: opts.color,
            pointBorderColor: TOKENS.surface,   // 2px surface ring
            pointBorderWidth: 2,
            pointHitRadius: 24,                 // generous hit target
            order: 1
          },
          {
            label: '50th percentile',
            data: opts.median,
            borderColor: TOKENS.reference,
            backgroundColor: TOKENS.reference,
            borderWidth: 2,
            borderDash: [5, 5],
            tension: 0.3,
            pointRadius: 0,
            pointHoverRadius: 0,
            order: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reduceMotion ? false : { duration: 700 },
        interaction: { mode: 'index', intersect: false },
        layout: { padding: { top: 4, right: 8, bottom: 0, left: 0 } },
        plugins: {
          legend: {
            position: 'bottom',
            align: 'start',
            labels: {
              boxWidth: 22,
              boxHeight: 2,
              padding: 16,
              color: TOKENS.inkSoft,   // text in ink, identity from the swatch
              font: { weight: '700' }
            }
          },
          tooltip: {
            backgroundColor: TOKENS.ink,
            titleColor: '#FFFFFF',
            bodyColor: '#F3E9DC',
            padding: 12,
            cornerRadius: 10,
            displayColors: true,
            boxWidth: 10,
            boxHeight: 10,
            usePointStyle: true,
            callbacks: {
              label: function (context) {
                return ' ' + context.dataset.label + ': ' +
                  context.parsed.y.toFixed(1) + ' ' + opts.unit;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: TOKENS.axis },
            ticks: { color: TOKENS.inkSoft, font: { weight: '700' } }
          },
          y: {
            title: {
              display: true,
              text: opts.axisLabel,
              color: TOKENS.inkSoft,
              font: { weight: '700' }
            },
            grid: { color: TOKENS.grid, drawTicks: false },  // solid hairline
            border: { display: false },
            ticks: {
              color: TOKENS.inkSoft,
              padding: 8,
              callback: function (value) { return value + ' ' + opts.unit; }
            }
          }
        }
      }
    };
  }

  initLogin();
  initDashboard();
})();
