/*
 * Brother Preferred Partner landing page ("old tech" version for brother.ca).
 *
 * Needs jQuery only (brother.ca loads 3.7.1). On brother.ca, jQuery is not exposed as `$`
 * and scripts are RequireJS modules, so this file would be wrapped as:
 *
 *   require(['modules/jquery-mozu'], function ($) { ...the body of init($)... });
 *
 * What it does:
 *   1. keeps the hero printer and the three advantage cards the same height as their
 *      neighbours (the CMS grid uses floats, which cannot do that on their own);
 *   2. runs the contact form. PROTOTYPE: the form validates and shows the thank-you
 *      message, but sends nothing anywhere;
 *   3. scrolls smoothly to in-page anchors ("Contact Us", "See the benefits").
 */
(function (window, $) {
  'use strict';
  if (!$) { return; }

  var MOBILE_MAX = 767;           // the CMS columns stack at and below this width
  var FAKE_SEND_MS = 900;         // how long the prototype pretends to send
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function isStacked() {
    return window.innerWidth <= MOBILE_MAX;
  }

  /* ---------- 1. Equal heights ---------- */
  function syncHeights() {
    var $visual = $('.bpp-hero__visual');
    var $cards = $('.bpp-card');
    $visual.css('height', '');
    $cards.css('height', '');
    if (isStacked()) { return; }

    // printer box: as tall as the text column, so the printer stands on the bottom of the band
    var textHeight = $('.bpp-hero__text').outerHeight();
    var offset = parseInt($visual.css('margin-top'), 10) || 0;
    if (textHeight) { $visual.css('height', (textHeight - offset) + 'px'); }

    // advantage cards: all as tall as the tallest one
    var tallest = 0;
    $cards.each(function () { tallest = Math.max(tallest, $(this).outerHeight()); });
    if (tallest) { $cards.css('height', tallest + 'px'); }
  }

  /* ---------- 2. Contact form ---------- */
  function initForm() {
    var $form = $('#bpp-form');
    if (!$form.length) { return; }
    var $card = $form.closest('.bpp-form');
    var $alert = $('#bpp-form-alert');
    var $submit = $('#bpp-submit');
    var order = ['firstName', 'lastName', 'acquisition', 'company', 'email', 'consent'];
    var attempted = false;
    var sending = false;

    function value(name) {
      return $.trim($('#bpp-' + name).val());
    }

    // "transactional" or "contractual", or '' when neither radio button is chosen
    function acquisition() {
      return $form.find('input[name="acquisition"]:checked').val() || '';
    }

    function validate() {
      var errors = {};
      if (!value('firstName')) { errors.firstName = 'First name is required.'; }
      if (!value('lastName')) { errors.lastName = 'Last name is required.'; }
      if (!acquisition()) { errors.acquisition = 'Please choose one of the two options.'; }
      if (!value('company')) { errors.company = 'Company is required.'; }
      if (!value('email')) { errors.email = 'Email is required.'; }
      else if (!EMAIL_RE.test(value('email'))) { errors.email = 'Please enter a valid email address.'; }
      if (!$('#bpp-consent').prop('checked')) { errors.consent = 'Please confirm your consent to continue.'; }
      return errors;
    }

    function render(errors) {
      var count = 0;
      $.each(order, function (i, name) {
        var message = errors[name];
        var $field = $form.find('[data-field="' + name + '"]');
        var $input = $('#bpp-' + name);
        var $message = $('#bpp-' + name + '-error');
        if (message) { count++; }
        $field.toggleClass('has-error', !!message);
        $message.text(message || '');
        if (message) { $input.attr({ 'aria-invalid': 'true', 'aria-describedby': 'bpp-' + name + '-error' }); }
        else { $input.removeAttr('aria-invalid aria-describedby'); }
      });
      var onlyEmailFormat = count === 1 && errors.email && errors.email.indexOf('Please enter') === 0;
      $alert.find('.bpp-alert__text').text(onlyEmailFormat ? 'Please check the highlighted field.' : 'Please fill in the required fields.');
      $alert.toggleClass('is-visible', count > 0);
      return count;
    }

    function firstInvalid(errors) {
      for (var i = 0; i < order.length; i++) { if (errors[order[i]]) { return order[i]; } }
      return null;
    }

    function showThanks() {
      var firstName = value('firstName');
      $card.css('min-height', $card.outerHeight() + 'px');   // keep the card the same size
      $('#bpp-thanks-title').text('Thank you, ' + firstName + '!');
      $card.addClass('is-sent');
      var title = document.getElementById('bpp-thanks-title');
      title.focus({ preventScroll: true });
      if (title.scrollIntoView) { title.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }

    $form.on('submit', function (event) {
      event.preventDefault();
      if (sending) { return; }
      var errors = validate();
      attempted = true;
      if (render(errors) > 0) {
        var first = firstInvalid(errors);
        // the radio group itself cannot take focus: focus its first button
        var $target = first === 'acquisition' ? $form.find('input[name="acquisition"]').first() : $('#bpp-' + first);
        $target.trigger('focus');
        return;
      }
      // Prototype only: nothing is sent. Wait a moment, then show the thank-you message.
      sending = true;
      $submit.prop('disabled', true).text('Sending…');
      window.setTimeout(showThanks, FAKE_SEND_MS);
    });

    // once the visitor has tried to send, errors clear as they are fixed
    $form.on('input change', 'input, textarea', function () {
      if (attempted && !sending) { render(validate()); }
    });
  }

  /* ---------- 3. Smooth scrolling to in-page anchors ---------- */
  // brother.ca's stylesheet is global, so the page cannot set scroll-behavior on <html>.
  function initAnchors() {
    $('.bpp').on('click', 'a[href^="#bpp-"]', function (event) {
      var $target = $(this.getAttribute('href'));
      if (!$target.length) { return; }
      event.preventDefault();
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var done = false;
      $('html, body').stop().animate({ scrollTop: $target.offset().top }, reduceMotion ? 0 : 600, function () {
        if (done) { return; }   // animate() calls back once for <html> and once for <body>
        done = true;
        // move keyboard focus to the section too, as the plain anchor would
        $target.attr('tabindex', '-1');
        $target[0].focus({ preventScroll: true });
      });
    });
  }

  function init() {
    // placeholder links (Privacy, Terms, FR) do nothing for now
    $('.bpp').on('click', '.bpp-dead-link', function (event) { event.preventDefault(); });

    initAnchors();

    initForm();
    syncHeights();
    $(window).on('load resize orientationchange', syncHeights);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(syncHeights); }
  }

  $(init);
})(window, window.jQuery);
