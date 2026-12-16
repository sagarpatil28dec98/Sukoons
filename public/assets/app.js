(function () {
  // Mobile nav drawer
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      nav.classList.toggle('is-open', !open);
    });
  }

  // Interactive grammar lesson practice exercise checker
  var exerciseForms = document.querySelectorAll('.exercise-check-form');
  exerciseForms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var slug = form.getAttribute('data-slug');
      var idx = form.getAttribute('data-index');
      var input = form.querySelector('input[name="answer"]');
      var output = form.querySelector('.exercise-feedback');
      var csrfInput = form.querySelector('input[name="_csrf"]');
      if (!input || !output) return;

      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      fetch('/api/grammar/' + encodeURIComponent(slug) + '/check-exercise', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrfInput ? csrfInput.value : '',
        },
        body: JSON.stringify({ index: Number(idx), answer: input.value }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          output.hidden = false;
          if (data.isCorrect) {
            output.className = 'exercise-feedback is-ok';
            output.textContent = 'Correct! Answer: ' + data.expected;
          } else {
            output.className = 'exercise-feedback is-err';
            output.textContent = 'Not quite. Expected: "' + data.expected + '" — Hint: ' + (data.hint || '');
          }
        })
        .catch(function () {
          output.hidden = false;
          output.className = 'exercise-feedback is-err';
          output.textContent = 'Could not check answer right now. Please try again.';
        })
        .finally(function () {
          if (btn) btn.disabled = false;
        });
    });
  });

  // Consultation slot picker sync
  var slotRadios = document.querySelectorAll('input[name="slot_id"]');
  var manualDateWrap = document.getElementById('manual-date-wrap');
  if (slotRadios.length && manualDateWrap) {
    var syncSlotState = function () {
      var customSelected = document.getElementById('slot-custom');
      manualDateWrap.style.display = customSelected && customSelected.checked ? 'grid' : 'none';
    };
    slotRadios.forEach(function (r) {
      r.addEventListener('change', syncSlotState);
    });
    syncSlotState();
  }

  // Accessible FAQ accordions
  var faqButtons = document.querySelectorAll('.faq-trigger');
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = expanded;
    });
  });

  // Form submit loading guard
  var forms = document.querySelectorAll('form[data-loading]');
  forms.forEach(function (f) {
    f.addEventListener('submit', function () {
      var btn = f.querySelector('button[type="submit"]');
      if (btn) {
        btn.setAttribute('data-orig-text', btn.textContent);
        btn.textContent = 'Submitting...';
        btn.disabled = true;
      }
    });
  });
})();
