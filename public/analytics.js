/* AfoLux Homes analytics loader (Google Analytics 4 + Microsoft Clarity).
 * - Loads only on the production host, so localhost and preview URLs stay out of the data.
 * - Loads only after the page has finished loading (window load, then idle callback),
 *   so the tags do not slow the first paint.
 * - Never loads on the admin view (#_af7k2).
 * - Conversion events sent to GA4:
 *     whatsapp_click  -> mark as a conversion (key event) in GA4: Admin > Events > Mark as key event
 *     phone_click     -> click on any tel: link
 *     form_submit     -> submit of a form with a data-analytics-form attribute (for example newsletter)
 *                        mark as a conversion (key event) in GA4: Admin > Events > Mark as key event
 */
(function () {
  "use strict";

  var GA_ID = "G-4VVBH090T6";
  var CLARITY_ID = "101ql39yn5x";
  var PROD_HOST = "afoluxhomes.vercel.app";

  // Test visits on localhost or preview URLs must not pollute the data.
  if (location.hostname !== PROD_HOST) return;

  // The admin view is the hash route #_af7k2 (for example https://afoluxhomes.vercel.app/#_af7k2).
  function isAdminView() {
    return /^#_af7k2/i.test(location.hash) || /^#_af7k2/i.test(location.pathname);
  }

  if (isAdminView()) return;
  if (window.__afoLuxAnalyticsStarted) return;
  window.__afoLuxAnalyticsStarted = true;

  var blocked = false;
  var gaReady = false;

  function stopOnAdmin() {
    // If the visitor opens the admin view in the same tab after the tags loaded, stop tracking.
    blocked = true;
    window["ga-disable-" + GA_ID] = true;
    try {
      if (typeof window.clarity === "function") window.clarity("consent", false);
      var clarityScript = document.querySelector('script[src*="clarity.ms"]');
      if (clarityScript && clarityScript.parentNode) clarityScript.parentNode.removeChild(clarityScript);
    } catch (error) {
      // Never let analytics errors break the page.
    }
  }

  window.addEventListener("hashchange", function () {
    if (isAdminView()) stopOnAdmin();
  });

  function track(name, params) {
    if (blocked || isAdminView() || !gaReady || typeof window.gtag !== "function") return;
    var data = params || {};
    data.transport_type = "beacon";
    window.gtag("event", name, data);
  }

  // WhatsApp click: every WhatsApp link and button on the site.
  function isWhatsAppHref(href) {
    var value = String(href || "").trim();
    if (/^whatsapp:/i.test(value)) return true;
    return /^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|chat\.whatsapp\.com)(\/|$|\?)/i.test(value);
  }

  document.addEventListener(
    "click",
    function (event) {
      var el = event.target;
      while (el && el !== document && el.nodeType === 1 && el.tagName !== "A") {
        el = el.parentElement;
      }
      if (!el || el.nodeType !== 1 || el.tagName !== "A") return;
      var href = el.getAttribute("href") || "";
      if (isWhatsAppHref(href)) {
        track("whatsapp_click", {
          link_url: href.slice(0, 300),
          link_text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80),
          page_path: location.pathname,
        });
      } else if (/^tel:/i.test(href)) {
        track("phone_click", {
          link_url: href.slice(0, 100),
          link_text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80),
          page_path: location.pathname,
        });
      }
    },
    true,
  );

  // Form submit: forms marked with data-analytics-form (newsletter, enquiry and contact forms).
  document.addEventListener(
    "submit",
    function (event) {
      var form = event.target;
      if (!form || form.nodeType !== 1 || form.tagName !== "FORM") return;
      var name = form.getAttribute("data-analytics-form");
      if (!name) return;
      track("form_submit", { form_name: name, page_path: location.pathname });
    },
    true,
  );

  function loadGA4() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    gaReady = true;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(script);
  }

  function loadClarity() {
    if (window.clarity) return;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = true;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
  }

  function startTags() {
    if (blocked || isAdminView()) return;
    try {
      loadGA4();
      loadClarity();
    } catch (error) {
      // Never let analytics errors break the page.
    }
  }

  function scheduleTags() {
    if (blocked || isAdminView()) return;
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(startTags, { timeout: 2000 });
    } else {
      window.setTimeout(startTags, 1);
    }
  }

  if (document.readyState === "complete") scheduleTags();
  else window.addEventListener("load", scheduleTags, { once: true });
})();
