// No Limit Roofing & Restoration — site interactions
(function () {
  "use strict";

  var FORM_EMAIL = "patrick@nolimitrr.com";

  /* ---------- footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- sticky header shadow ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile navigation ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeNav();
    });
  }

  /* ---------- active nav link ---------- */
  var sectionIds = ["services", "claims", "work", "reviews", "estimate"];
  var navLinks = {};
  sectionIds.forEach(function (id) {
    var link = nav && nav.querySelector('a[href="#' + id + '"]');
    if (link) navLinks[id] = link;
  });

  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = navLinks[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(navLinks).forEach(function (key) {
            navLinks[key].classList.remove("is-active");
          });
          link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) navObserver.observe(section);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -35px 0px" });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ---------- estimate form ---------- */
  var form = document.getElementById("estimateForm");
  var success = document.getElementById("formSuccess");
  var errorBox = document.getElementById("formError");
  var successName = document.getElementById("successName");
  var successEmail = document.getElementById("successEmail");
  var resetButton = document.getElementById("successReset");
  var phoneInput = document.getElementById("phone");

  if (!form) return;

  var fields = {
    name: document.getElementById("fullName"),
    phone: phoneInput,
    email: document.getElementById("email"),
    address: document.getElementById("address"),
    service: document.getElementById("service"),
    message: document.getElementById("message")
  };

  function digits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    var d = digits(value).slice(0, 10);
    if (d.length < 4) return d;
    if (d.length < 7) return "(" + d.slice(0, 3) + ") " + d.slice(3);
    return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      var start = phoneInput.selectionStart;
      var before = phoneInput.value.length;
      phoneInput.value = formatPhone(phoneInput.value);
      if (start !== null) {
        var after = phoneInput.value.length;
        var next = start + (after - before);
        phoneInput.setSelectionRange(next, next);
      }
    });
  }

  function markField(field, isInvalid) {
    if (!field) return;
    field.classList.toggle("is-invalid", isInvalid);
    if (isInvalid) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function clearInvalid() {
    Object.keys(fields).forEach(function (key) { markField(fields[key], false); });
    if (errorBox) errorBox.hidden = true;
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  Object.keys(fields).forEach(function (key) {
    var field = fields[key];
    if (!field) return;
    field.addEventListener("input", function () {
      markField(field, false);
      if (errorBox) errorBox.hidden = true;
    });
    field.addEventListener("change", function () {
      markField(field, false);
      if (errorBox) errorBox.hidden = true;
    });
  });

  function buildMessage(data) {
    return [
      "Hi No Limit Roofing & Restoration,",
      "",
      "I would like to request a free inspection and estimate.",
      "",
      "Name: " + data.name,
      "Phone: " + data.phone,
      "Email: " + data.email,
      "Property address / city: " + data.address,
      "Service needed: " + data.service,
      "Message: " + (data.message || "No additional details provided."),
      "",
      "Thank you."
    ].join("\n");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var data = {
      name: fields.name.value.trim(),
      phone: formatPhone(fields.phone.value),
      email: fields.email.value.trim(),
      address: fields.address.value.trim(),
      service: fields.service.value,
      message: fields.message.value.trim()
    };

    var checks = [
      [fields.name, data.name.length > 1],
      [fields.phone, digits(data.phone).length === 10],
      [fields.email, isValidEmail(data.email)],
      [fields.address, data.address.length > 1],
      [fields.service, Boolean(data.service)]
    ];

    var valid = true;
    var firstInvalid = null;

    checks.forEach(function (check) {
      var field = check[0];
      var fieldValid = check[1];
      markField(field, !fieldValid);
      if (!fieldValid) {
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!valid) {
      if (errorBox) errorBox.hidden = false;
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (errorBox) errorBox.hidden = true;

    var subject = "Free inspection request — " + data.name;
    var body = buildMessage(data);
    var mailto = "mailto:" + FORM_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    if (successName) successName.textContent = data.name.split(/\s+/)[0];
    if (successEmail) successEmail.href = mailto;

    form.hidden = true;
    if (success) {
      success.hidden = false;
      success.focus();
    }

    window.location.href = mailto;
  });

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      if (success) success.hidden = true;
      form.hidden = false;
      if (fields.name) fields.name.focus();
    });
  }
})();
