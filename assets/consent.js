(function () {
  var KEY = "wdt-consent";
  var banner = document.getElementById("consent-banner");
  var accept = document.getElementById("consent-accept");
  var reject = document.getElementById("consent-reject");
  var settings = document.getElementById("cookie-settings");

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

  function update(storage) {
    if (typeof gtag === "function") {
      gtag("consent", "update", { analytics_storage: storage });
    }
  }

  if (accept) {
    accept.addEventListener("click", function () {
      write("granted");
      update("granted");
      hide();
    });
  }
  if (reject) {
    reject.addEventListener("click", function () {
      write("denied");
      update("denied");
      hide();
    });
  }
  if (settings) {
    settings.addEventListener("click", function (event) {
      event.preventDefault();
      show();
    });
  }

  var choice = read();
  if (choice === "granted" || choice === "denied") {
    hide();
  } else {
    show();
  }
})();
