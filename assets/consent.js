(function () {
  var KEY = "wdt-consent";
  var script = document.querySelector("script[data-ga4-loader]");
  var banner = document.getElementById("consent-banner");
  var accept = document.getElementById("consent-accept");
  var reject = document.getElementById("consent-reject");
  var settings = document.getElementById("cookie-settings");
  var loaded = false;

  function read() {
    try {
      return localStorage.getItem(KEY) || "";
    } catch (err) {
      return "";
    }
  }

  function write(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (err) {}
  }

  function show() {
    if (banner) banner.hidden = false;
  }

  function hide() {
    if (banner) banner.hidden = true;
  }

  function hasGpc() {
    try {
      if (typeof navigator !== "undefined" && navigator.globalPrivacyControl === true) {
        return true;
      }
    } catch (err) {}
    return false;
  }

  function deny() {
    if (typeof gtag === "function") {
      gtag("consent", "update", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied"
      });
    }
  }

  function pagePath() {
    try {
      return window.location.origin + window.location.pathname;
    } catch (err) {
      return undefined;
    }
  }

  function loadGA4() {
    if (loaded || !script || typeof gtag !== "function") return;
    var id = script.getAttribute("data-ga4-id") || "";
    var loader = script.getAttribute("data-ga4-loader") || "https://www.googletagmanager.com/gtag/js";
    if (!/^G-[A-Z0-9]+$/.test(id)) return;
    loaded = true;
    gtag("consent", "update", { analytics_storage: "granted" });
    var tag = document.createElement("script");
    tag.async = true;
    tag.src = loader + "?id=" + encodeURIComponent(id);
    document.head.appendChild(tag);
    gtag("js", new Date());
    var config = { anonymize_ip: true };
    var path = pagePath();
    if (path) {
      config.page_location = path;
    }
    gtag("config", id, config);
  }

  function applyReject() {
    write("denied");
    deny();
    hide();
  }

  function applyAccept() {
    write("granted");
    loadGA4();
    hide();
  }

  if (accept) {
    accept.addEventListener("click", function () {
      applyAccept();
    });
  }
  if (reject) {
    reject.addEventListener("click", function () {
      applyReject();
    });
  }
  if (settings) {
    settings.addEventListener("click", function (event) {
      event.preventDefault();
      show();
    });
  }

  var choice = read();
  if (hasGpc()) {
    applyReject();
  } else if (choice === "granted") {
    loadGA4();
    hide();
  } else if (choice === "denied") {
    deny();
    hide();
  } else {
    show();
  }
})();
