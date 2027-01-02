/* Google Analytics 4. Nothing loads from Google, and no cookie is set, until a visitor accepts. */
(function () {
  'use strict';
  var GA_ID = 'G-5HDPQBXH4T'; // the GA4 Measurement ID. If emptied, the live site shows and tracks nothing.

  var KEY = 'analytics-consent';
  var live = /^(www\.)?olivernewton\.uk$/.test(location.hostname);
  var loaded = false, banner = null;
  if (live && !GA_ID) return;

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    if (!live) return; // local previews never send data
    window['ga-disable-' + GA_ID] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted'
    });
    gtag('js', new Date());
    gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function stop() {
    window['ga-disable-' + GA_ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      ['', ';domain=' + location.hostname, ';domain=.olivernewton.uk'].forEach(function (d) {
        document.cookie = name + '=;path=/;max-age=0' + d;
      });
    });
  }

  function choose(v) {
    save(v);
    if (v === 'yes') start(); else stop();
    banner.hidden = true;
  }

  function show() {
    if (!banner) {
      var css = document.createElement('style');
      css.textContent =
        '.consent{position:fixed;z-index:70;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));width:min(25rem,100% - 24px);padding:1.15rem 1.25rem;background:#1c1c22;color:#f5f5fa;border:1px solid rgba(255,255,255,.18);border-radius:18px;box-shadow:0 18px 40px rgba(0,0,0,.5);font-size:.95rem;line-height:1.5}' +
        '@media (min-width:700px){.consent{left:auto;right:max(12px,env(safe-area-inset-right))}}' + // clear of the hero buttons
        '.consent[hidden]{display:none}.has-np .consent{bottom:120px}' +
        '.consent p{margin:0 0 .9rem}.consent a{color:inherit}' +
        '.consent div{display:flex;gap:.6rem}' +
        '.consent button{flex:1;min-height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.38);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}' +
        '.consent button:hover{background:rgba(255,255,255,.08)}';
      document.head.appendChild(css);
      banner = document.createElement('section');
      banner.className = 'consent';
      banner.setAttribute('aria-label', 'Analytics cookies');
      banner.innerHTML = '<p>Can this site use Google Analytics cookies to count visits and see which pages are useful? ' +
        '<a href="https://policies.google.com/technologies/partner-sites">How Google uses this data</a></p>' +
        '<div><button type="button" data-v="no">No thanks</button><button type="button" data-v="yes">Accept</button></div>';
      banner.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (b) choose(b.getAttribute('data-v'));
      });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
  }

  // Lets visitors change their mind later
  var foot = document.querySelector('.foot-bottom');
  if (foot) {
    var link = document.createElement('button');
    link.type = 'button';
    link.className = 'consent-link';
    link.style.cssText = 'padding:.5rem 0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer';
    link.textContent = 'Cookie settings';
    link.addEventListener('click', function () { show(); banner.querySelector('button').focus(); });
    foot.appendChild(link);
  }

  // A completed booking form (it has just opened WhatsApp). Only the fact is sent, none of the answers.
  document.addEventListener('submit', function (e) {
    if (!loaded || saved() === 'no' || !e.target.matches('.form') || e.target.querySelector('.fine.error')) return;
    gtag('event', 'booking_enquiry');
  });

  if (saved() === 'yes') start();
  else if (saved() !== 'no') show();
})();
