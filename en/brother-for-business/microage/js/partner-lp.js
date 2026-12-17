/*
 * Brother Preferred Partner landing page, HTML version for brother.ca.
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
 *   3. scrolls smoothly to in-page anchors ("Contact Us", "See the Benefits");
 *   4. shows the rest of the consent text, or only its first two lines (Show More / Show Less);
 *   5. shows a branch's address under its name, or hides it again (the red + / -), if the
 *      partner's list has branches;
 *   6. pushes the tracking events to Google Tag Manager's dataLayer (see section 6).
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
    var order = ['firstName', 'lastName', 'company', 'email', 'phone', 'consent'];
    var attempted = false;
    var sending = false;

    function value(name) {
      return $.trim($('#bpp-' + name).val());
    }

    function validate() {
      var errors = {};
      if (!value('firstName')) { errors.firstName = 'First name is required.'; }
      if (!value('lastName')) { errors.lastName = 'Last name is required.'; }
      if (!value('company')) { errors.company = 'Company is required.'; }
      if (!value('email')) { errors.email = 'Email is required.'; }
      else if (!EMAIL_RE.test(value('email'))) { errors.email = 'Please enter a valid email address.'; }
      if (!value('phone')) { errors.phone = 'Phone is required.'; }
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
      // Tracking: the form was sent. Only the type of customer, never what the visitor typed.
      // On brother.ca, push it once the server has accepted the form.
      track('lp_form_submit', {
        lp_customer_type: $form.find('input[name="acquisition"]:checked').val() || 'not_answered'
      });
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
        $('#bpp-' + firstInvalid(errors)).trigger('focus');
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

  /* ---------- 4. Show More / Show Less on the consent text ---------- */
  function initConsentText() {
    $('#bpp-consent-more').on('click', function () {
      var isShort = $(this).closest('.bpp-consent').toggleClass('is-short').hasClass('is-short');
      $(this).text(isShort ? 'Show More' : 'Show Less').attr('aria-expanded', String(!isShort));
    });
  }

  /* ---------- 5. A partner's branches: the name, then the address on click ---------- */
  function initBranches() {
    $('.bpp').on('click', '.bpp-details__toggle', function () {
      var isOpen = $(this).closest('li').toggleClass('is-open').hasClass('is-open');
      $(this).attr('aria-expanded', String(isOpen)).find('.bpp-details__sign').text(isOpen ? '\u2212' : '+');
      if (isOpen) { track('lp_address_expand', { lp_branch: $(this).attr('data-track-branch') || '' }); }
    });
  }

  /* ---------- 6. Tracking: Google Tag Manager events ---------- */
  // The GTM snippet is in the page (<head> and right after <body>), with a placeholder ID,
  // GTM-XXXXXXX. This section only pushes events to window.dataLayer: GTM's triggers and tags
  // decide what to do with them. Type dataLayer in the browser's console to see them.
  //
  // Every event carries lp_partner (the page's data-track-partner: "jbm", "microage"...).
  //   lp_hero_view        the visitor arrives: the hero is on screen (once)
  //   lp_scroll_50        the visitor has scrolled to the middle of the page (once)
  //   lp_address_expand   a branch's address is opened (the red +); lp_branch: "goderich"...
  //   lp_shop_click       a "Shop Now" link
  //   lp_contact_click    the hero's "Contact Us" button
  //   lp_phone_click      a phone number; lp_phone_id: "hero", "contact-list", "thank-you",
  //                       or "branch-goderich", "branch-kincardine", "branch-wingham"...
  //   lp_form_submit      the contact form was sent; lp_customer_type: "transactional",
  //                       "contractual" or "not_answered" (the optional question)
  // Links and buttons are marked in the page with data-track-event (and data-track-phone).
  //
  // No personal data, ever: never push a name, an email, a phone number the visitor typed, or
  // the content of a field. GTM keeps the keys of one push for the next ones, so read
  // lp_branch, lp_phone_id and lp_customer_type only on their own event.
  function track(event, params) {
    var data = { event: event, lp_partner: $('.bpp').attr('data-track-partner') || '' };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push($.extend(data, params));
  }

  function initTracking() {
    // Clicks on the marked links and buttons
    $('.bpp').on('click', '[data-track-event]', function () {
      var phone = $(this).attr('data-track-phone');
      track($(this).attr('data-track-event'), phone ? { lp_phone_id: phone } : {});
    });

    // Arrival: the hero is at least half on screen
    var hero = $('.bpp-band--hero')[0];
    if (hero && 'IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) { return; }
        observer.disconnect();
        track('lp_hero_view');
      }, { threshold: 0.5 });
      observer.observe(hero);
    } else {
      track('lp_hero_view');
    }

    // Scroll to the middle: the bottom of the window passes half the page's height
    $(window).on('scroll.bppTracking', function () {
      if ($(window).scrollTop() + $(window).height() < $(document).height() / 2) { return; }
      $(window).off('scroll.bppTracking');
      track('lp_scroll_50');
    });
  }

  function init() {
    initTracking();
    initAnchors();
    initForm();
    initConsentText();
    initBranches();
    syncHeights();
    $(window).on('load resize orientationchange', syncHeights);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(syncHeights); }
  }

  $(init);
})(window, window.jQuery);
