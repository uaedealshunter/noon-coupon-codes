
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;

  function flash(button, key) {
    var label = button.querySelector('.lbl');
    if (!label) return;

    var original = button.getAttribute('data-orig');

    if (original === null) {
      original = label.textContent;
      button.setAttribute('data-orig', original);
    }

    label.textContent = button.getAttribute(key) || original;
    button.classList.toggle('done', key === 'data-done');

    clearTimeout(button._t);

    button._t = setTimeout(function () {
      label.textContent = original;
      button.classList.remove('done');
    }, 2200);
  }

  function legacyCopy(text) {
    var area = d.createElement('textarea');

    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';

    d.body.appendChild(area);
    area.select();

    var ok = false;

    try {
      ok = d.execCommand('copy');
    } catch (e) {
      // Clipboard fallback failed.
    }

    d.body.removeChild(area);

    return ok;
  }

  d.addEventListener('click', function (event) {
    var target = event.target;

    // Safely handle text-node click targets.
    if (target && target.nodeType !== 1) {
      target = target.parentElement;
    }

    if (!target || typeof target.closest !== 'function') return;

    // Copy coupon code.
    var button = target.closest('[data-copy]');

    if (button) {
      var code = button.getAttribute('data-copy');

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(function () {
          flash(button, 'data-done');
        }, function () {
          flash(button, legacyCopy(code) ? 'data-done' : 'data-fail');
        });
      } else {
        flash(button, legacyCopy(code) ? 'data-done' : 'data-fail');
      }

      return;
    }

    // Switch between UAE and KSA.
    var countryButton = target.closest('[data-set-country]');

    if (countryButton) {
      h.setAttribute(
        'data-country',
        countryButton.getAttribute('data-set-country')
      );

      d.querySelectorAll('[data-set-country]').forEach(function (item) {
        item.setAttribute(
          'aria-pressed',
          String(item === countryButton)
        );
      });

      return;
    }

    // Native sharing.
    var shareButton = target.closest('[data-share]');

    if (shareButton && navigator.share) {
      navigator.share({
        title: d.title,
        url: shareButton.getAttribute('data-share')
      }).catch(function () {
        // Sharing dismissed or unavailable.
      });
    }
  });

  // IMPORTANT:
  // Never automatically change coupon verification dates.
  // Only check actual expiry dates using Dubai time.

  var expiringCodes = d.querySelectorAll('.tk[data-expiry]');

  if (expiringCodes.length) {
    var today = null;

    try {
      today = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Dubai'
      }).format(new Date());
    } catch (e) {
      // Leave expiry styling unchanged if date formatting fails.
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(today || '')) {
      expiringCodes.forEach(function (codeElement) {
        var expiry = codeElement.getAttribute('data-expiry');

        if (
          expiry &&
          /^\d{4}-\d{2}-\d{2}$/.test(expiry) &&
          today > expiry
        ) {
          codeElement.classList.add('exp');
        }
      });
    }
  }

  // Display native share buttons when supported.
  if (navigator.share) {
    d.querySelectorAll('[data-share]').forEach(function (shareButton) {
      shareButton.hidden = false;
    });
  }

})();
