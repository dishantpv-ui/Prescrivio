/* Prescrivio Solutions — interaction layer
   Progressive enhancement only: every page is readable without JS. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------------------------------------------------------------- Header */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var toTop = $(".to-top");

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
    }
  }
  var rafPending = false;
  window.addEventListener("scroll", function () {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(function () { onScroll(); rafPending = false; });
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------- Mobile nav */
  var toggle = $(".nav-toggle");
  var drawer = $(".drawer");

  function setDrawer(open) {
    if (!toggle || !drawer) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) {
      var first = drawer.querySelector("a, button");
      if (first) first.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      setDrawer(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) setDrawer(false);
    });
    $$("a", drawer).forEach(function (a) {
      a.addEventListener("click", function () { setDrawer(false); });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1259 && drawer.classList.contains("is-open")) setDrawer(false);
    });
  }

  /* --------------------------------------------------------------- Reveals */
  var revealEls = $$("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* -------------------------------------------------------------- Counters */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count") || "0");
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    var start = null;
    var duration = 1500;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) window.requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    }
    window.requestAnimationFrame(tick);
  }

  var counters = $$("[data-count]");
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
    } else {
      var countObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { countObserver.observe(el); });
    }
  }

  /* ----------------------------------------------------- Capability explorer */
  var capItems = $$(".cap-item");
  if (capItems.length) {
    var capImages = $$(".cap-visual img");
    var capCaption = $(".cap-visual__caption");
    capItems.forEach(function (item, i) {
      function activate() {
        capItems.forEach(function (o) { o.classList.remove("is-active"); o.setAttribute("aria-selected", "false"); });
        item.classList.add("is-active");
        item.setAttribute("aria-selected", "true");
        var key = item.getAttribute("data-cap");
        capImages.forEach(function (img) {
          img.classList.toggle("is-visible", img.getAttribute("data-cap") === key);
        });
        if (capCaption) {
          var t = capCaption.querySelector("b");
          var s = capCaption.querySelector("span");
          if (t) t.textContent = item.getAttribute("data-title") || "";
          if (s) s.textContent = item.getAttribute("data-index") || "";
        }
      }
      item.addEventListener("mouseenter", activate);
      item.addEventListener("focus", activate);
      item.addEventListener("click", activate);
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
        if (e.key === "ArrowDown" && capItems[i + 1]) { e.preventDefault(); capItems[i + 1].focus(); }
        if (e.key === "ArrowUp" && capItems[i - 1]) { e.preventDefault(); capItems[i - 1].focus(); }
      });
    });
  }

  /* ------------------------------------------------------- Programme pathway */
  var pathway = $("[data-pathway]");
  if (pathway) {
    var stageBtns = $$(".pathway__step", pathway);
    var stagePanels = $$(".pathway__panel", pathway);

    var showStage = function (index) {
      stageBtns.forEach(function (btn, i) {
        var active = i === index;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.setAttribute("tabindex", active ? "0" : "-1");
      });
      stagePanels.forEach(function (panel, i) {
        if (i === index) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
      });
    };

    stageBtns.forEach(function (btn, i) {
      btn.addEventListener("click", function () { showStage(i); });
      btn.addEventListener("mouseenter", function () { showStage(i); });
      btn.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = stageBtns[(i + 1) % stageBtns.length];
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = stageBtns[(i - 1 + stageBtns.length) % stageBtns.length];
        if (e.key === "Home") next = stageBtns[0];
        if (e.key === "End") next = stageBtns[stageBtns.length - 1];
        if (!next) return;
        e.preventDefault();
        showStage(stageBtns.indexOf(next));
        next.focus();
      });
    });

    var pathwayDetail = $(".pathway__detail", pathway);
    var helixTilt = $(".helix__tilt", pathway);
    var finePointer = window.matchMedia("(pointer: fine)").matches;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (pathwayDetail && helixTilt && finePointer && !reduceMotion) {
      pathwayDetail.addEventListener("pointermove", function (e) {
        var r = pathwayDetail.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        helixTilt.style.setProperty("--tiltx", (-dy * 12).toFixed(2) + "deg");
        helixTilt.style.setProperty("--tilty", (dx * 16).toFixed(2) + "deg");
      });
      pathwayDetail.addEventListener("pointerleave", function () {
        helixTilt.style.setProperty("--tiltx", "0deg");
        helixTilt.style.setProperty("--tilty", "0deg");
      });
    }
  }

  /* ------------------------------------------------------------- Accordions */
  function closePanel(panel) {
    panel.style.height = panel.scrollHeight + "px";
    window.requestAnimationFrame(function () {
      panel.style.height = "0px";
    });
  }

  $$(".acc-btn").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      var group = btn.closest("[data-accordion-group]");
      if (group) {
        $$(".acc-btn", group).forEach(function (other) {
          if (other === btn || other.getAttribute("aria-expanded") !== "true") return;
          var op = document.getElementById(other.getAttribute("aria-controls"));
          other.setAttribute("aria-expanded", "false");
          if (op) closePanel(op);
        });
      }
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      if (open) {
        closePanel(panel);
      } else {
        panel.style.height = panel.scrollHeight + "px";
        window.setTimeout(function () {
          if (btn.getAttribute("aria-expanded") === "true") panel.style.height = "auto";
        }, 340);
      }
    });
  });

  window.addEventListener("resize", function () {
    $$(".acc-panel").forEach(function (p) {
      if (p.style.height && p.style.height !== "auto" && p.style.height !== "0px") p.style.height = "auto";
    });
  });

  /* ------------------------------------------------------------------ Tabs */
  $$("[data-tabs]").forEach(function (group) {
    var tabs = $$(".tab", group);
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.classList.remove("is-active");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        var target = document.getElementById(tab.getAttribute("aria-controls"));
        if (target) target.classList.add("is-active");
      });
    });
  });

  /* --------------------------------------------------------------- Filters */
  $$("[data-filter-group]").forEach(function (group) {
    var chips = $$(".chip", group);
    var items = $$("[data-filter-item]");
    var countEl = $("[data-filter-count]");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var value = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.classList.remove("is-active"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("is-active");
        chip.setAttribute("aria-pressed", "true");
        var shown = 0;
        items.forEach(function (item) {
          var match = value === "all" || (item.getAttribute("data-filter-item") || "").split(" ").indexOf(value) !== -1;
          item.style.display = match ? "" : "none";
          if (match) shown++;
        });
        if (countEl) countEl.textContent = shown + (shown === 1 ? " result" : " results");
      });
    });
  });

  /* ------------------------------------------------------------ Reading TOC */
  var tocLinks = $$(".toc a");
  if (tocLinks.length) {
    var headings = tocLinks.map(function (a) {
      return document.getElementById(a.getAttribute("href").replace("#", ""));
    }).filter(Boolean);

    if ("IntersectionObserver" in window) {
      var tocObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          tocLinks.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      }, { rootMargin: "-20% 0px -65% 0px" });
      headings.forEach(function (h) { tocObserver.observe(h); });
    }

    var rp = $(".reading-progress");
    if (rp) {
      var article = $(".article-body");
      window.addEventListener("scroll", function () {
        if (!article) return;
        var rect = article.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.4;
        var passed = Math.min(Math.max(-rect.top + 80, 0), total);
        rp.style.width = (total > 0 ? (passed / total) * 100 : 0) + "%";
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------- Enquiry wizard */
  var config = window.PRESCRIVIO || {};
  var formEndpoint = config.formEndpoint || "";
  var fallbackEmail = config.enquiryEmail || "";

  $$("form[data-wizard]").forEach(function (form) {
    var steps = $$(".form-step", form);
    var dots = $$(".form-step-dot", form);
    var success = $(".form-success", form);
    var current = 0;

    function showStep(index) {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach(function (s, i) { s.classList.toggle("is-active", i === current); });
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === current);
        d.classList.toggle("is-done", i < current);
      });
      var heading = steps[current].getAttribute("data-step-title");
      if (heading) {
        var live = $("[data-step-live]", form);
        if (live) live.textContent = heading;
      }
      if (current === steps.length - 1) buildReview();
      var firstField = steps[current].querySelector("input:not([type=hidden]):not([type=file]), select, textarea");
      if (firstField && arguments[1] !== false) firstField.focus({ preventScroll: false });
      form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    function fieldError(field, message) {
      var wrapper = field.closest(".field") || field.parentElement;
      if (!wrapper) return;
      wrapper.classList.add("has-error");
      var err = wrapper.querySelector(".field__error");
      if (err && message) err.textContent = message;
    }

    function clearError(field) {
      var wrapper = field.closest(".field") || field.parentElement;
      if (wrapper) wrapper.classList.remove("has-error");
    }

    function validateStep() {
      var ok = true;
      var firstBad = null;
      $$("input, select, textarea", steps[current]).forEach(function (field) {
        if (field.type === "hidden") return;
        if (field.type === "file") {
          if (field.hasAttribute("required") && (!field.files || !field.files.length)) {
            fieldError(field, "Please attach a file.");
            ok = false;
            if (!firstBad) firstBad = field;
          } else {
            clearError(field);
          }
          return;
        }
        var required = field.hasAttribute("required") && !(field.type === "checkbox" && !field.checked);
        if (field.type === "checkbox" && field.hasAttribute("required") && !field.checked) {
          fieldError(field, "Please confirm to continue.");
          ok = false;
          if (!firstBad) firstBad = field;
          return;
        }
        if (field.type === "checkbox") return;
        if (required && !field.value.trim()) {
          fieldError(field, "This field is required.");
          ok = false;
          if (!firstBad) firstBad = field;
        } else if (field.type === "email" && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(field.value)) {
          fieldError(field, "Please enter a valid email address.");
          ok = false;
          if (!firstBad) firstBad = field;
        } else if (field.type === "tel" && field.value && field.value.replace(/[^\d]/g, "").length < 7) {
          fieldError(field, "Please enter a valid contact number.");
          ok = false;
          if (!firstBad) firstBad = field;
        } else {
          clearError(field);
        }
      });
      if (firstBad) firstBad.focus({ preventScroll: false });
      return ok;
    }

    function buildReview() {
      var review = $("[data-review]", form);
      if (!review) return;
      var dl = document.createElement("dl");
      var groups = [
        ["name", "Full name"], ["company", "Company"], ["email", "Business email"],
        ["phone", "Contact number"], ["country", "Country"], ["industry", "Industry"],
        ["service", "Service required"], ["timeline", "Timeline"], ["message", "Project description"],
        ["position", "Position applied for"], ["experience", "Experience"]
      ];
      groups.forEach(function (g) {
        var input = form.querySelector('[name="' + g[0] + '"]');
        if (!input || !input.value) return;
        var dt = document.createElement("dt");
        dt.textContent = g[1];
        var dd = document.createElement("dd");
        dd.textContent = input.value;
        dl.appendChild(dt);
        dl.appendChild(dd);
      });
      review.innerHTML = "";
      review.appendChild(dl);
      var file = form.querySelector('input[type="file"]');
      var note = $("[data-file-note]", form);
      if (note) {
        note.textContent = file && file.files && file.files.length
          ? "Attached: " + file.files[0].name
          : "No file attached.";
      }
    }

    $$("[data-next]", form).forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!validateStep()) return;
        if (current === steps.length - 2) buildReview();
        showStep(current + 1);
      });
    });
    $$("[data-prev]", form).forEach(function (btn) {
      btn.addEventListener("click", function () { showStep(current - 1); });
    });

    $$("input, select, textarea", form).forEach(function (field) {
      field.addEventListener("input", function () { clearError(field); });
      field.addEventListener("change", function () { clearError(field); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateStep()) return;
      var honeypot = form.querySelector('[name="website"]');
      if (honeypot && honeypot.value) {
        var fake = success || form;
        if (success) { success.hidden = false; }
        return;
      }
      var submitBtn = form.querySelector('[type="submit"]');
      var original = submitBtn ? submitBtn.innerHTML : "";
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

      var data = new FormData(form);
      var summary = [];
      data.forEach(function (value, key) {
        if (value instanceof File) return;
        if (["consent", "privacy", "formName"].indexOf(key) !== -1) return;
        summary.push(key + ": " + value);
      });
      var subject = (data.get("formName") || "Website enquiry") + " — " + (data.get("company") || data.get("name") || "Website");

      function finish() {
        if (success) {
          $$(".form-step, .form-actions, .form-steps", form).forEach(function (el) {
            el.style.display = "none";
          });
          success.hidden = false;
          success.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
          if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = original; }
        }
      }

      if (formEndpoint) {
        fetch(formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (res) {
            if (!res.ok) throw new Error("Request failed");
            finish();
          })
          .catch(function () {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = original; }
            var live = $("[data-form-error]", form);
            if (live) {
              live.hidden = false;
              live.textContent = "We could not send your enquiry automatically. Please email us directly at " + fallbackEmail + ".";
            }
          });
        return;
      }

      var body = summary.join("\n") + "\n\nSent from prescrivio.com";
      var mailto = "mailto:" + fallbackEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      window.setTimeout(function () {
        window.location.href = mailto;
        finish();
      }, 350);
    });
  });

  /* ------------------------------------------------------- Meeting booking */
  function pad2(n) { return String(n).padStart(2, "0"); }

  function downloadIcs(text, filename) {
    try {
      var blob = new Blob([text], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    } catch (err) {}
  }

  function icsText(value) {
    return String(value || "")
      .replace(/[\r\n]+/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  $$("form[data-booking]").forEach(function (form) {
    var dateInput = form.querySelector('[name="date"]');
    var result = form.querySelector(".booking-result");
    var fields = form.querySelector(".booking-fields");
    var summaryEl = form.querySelector("[data-booking-summary]");
    var gcalLink = form.querySelector("[data-gcal]");
    var icsBtn = form.querySelector("[data-ics]");
    var mailLink = form.querySelector("[data-mail]");
    var saved = null;

    if (dateInput) {
      var now = new Date();
      dateInput.min = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
      dateInput.addEventListener("change", function () { checkSunday(); });
    }

    function checkSunday() {
      if (!dateInput || !dateInput.value) return true;
      var d = new Date(dateInput.value + "T12:00:00");
      var wrap = dateInput.closest(".field");
      if (d.getDay() === 0) {
        if (wrap) {
          wrap.classList.add("has-error");
          var err = wrap.querySelector(".field__error");
          if (err) err.textContent = "Sunday appointments are not available — please choose Monday to Saturday.";
        }
        return false;
      }
      if (wrap) wrap.classList.remove("has-error");
      return true;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      if (data.get("website")) return;

      var ok = true;
      var firstBad = null;
      $$("input, select, textarea", form).forEach(function (f) {
        if (f.type === "hidden") return;
        var wrap = f.closest(".field");
        if (f.type === "checkbox") {
          if (f.required && !f.checked) {
            ok = false;
            if (wrap) wrap.classList.add("has-error");
            if (!firstBad) firstBad = f;
          }
          return;
        }
        if (f.required && !f.value.trim()) {
          ok = false;
          if (wrap) wrap.classList.add("has-error");
          if (!firstBad) firstBad = f;
          return;
        }
        if (f.type === "email" && f.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value)) {
          ok = false;
          if (wrap) wrap.classList.add("has-error");
          if (!firstBad) firstBad = f;
          return;
        }
        if (wrap) wrap.classList.remove("has-error");
      });
      if (!checkSunday()) ok = false;
      if (!ok) {
        if (firstBad) firstBad.focus();
        return;
      }

      var parts = String(data.get("date")).split("-").map(Number);
      var tp = String(data.get("time")).split(":").map(Number);
      var duration = parseInt(String(data.get("duration") || "30"), 10) || 30;
      var start = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], tp[0], tp[1]) - 5.5 * 3600 * 1000);
      var end = new Date(start.getTime() + duration * 60000);
      var fmt = function (d) {
        return d.getUTCFullYear() + pad2(d.getUTCMonth() + 1) + pad2(d.getUTCDate()) + "T" + pad2(d.getUTCHours()) + pad2(d.getUTCMinutes()) + "00Z";
      };

      var prettyDate = new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString("en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
      });
      var pretty = prettyDate + " at " + String(data.get("time")) + " IST";
      var format = String(data.get("meetingType"));
      var subject = "Meeting request — Prescrivio Solutions (" + pretty + ")";
      var lines = [
        "Meeting request submitted via the Prescrivio Solutions website.",
        "Name: " + data.get("name"),
        "Company: " + data.get("company"),
        "Email: " + data.get("email"),
        "Phone: " + data.get("phone"),
        "Country: " + data.get("country"),
        "Area of interest: " + data.get("service"),
        "Format: " + format,
        "Duration: " + duration + " minutes",
        "Requested slot: " + pretty,
        "Notes: " + (data.get("notes") || "—"),
      ];
      var description = lines.join("\n");
      var location =
        format.indexOf("In person") === 0
          ? (window.PRESCRIVIO || {}).bookingLocation || "Mohali, Punjab, India"
          : format.indexOf("Video") === 0
            ? "Video call — link provided on confirmation"
            : "Telephone call";

      var ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Prescrivio Solutions Ltd//Meeting booking//EN",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        "UID:prescrivio-" + Date.now() + "@prescrivio.com",
        "DTSTAMP:" + fmt(new Date()),
        "DTSTART:" + fmt(start),
        "DTEND:" + fmt(end),
        "SUMMARY:" + icsText(subject),
        "DESCRIPTION:" + icsText(description),
        "LOCATION:" + icsText(location),
        "ORGANIZER;CN=Prescrivio Solutions Ltd:mailto:" + ((window.PRESCRIVIO || {}).bookingEmail || ""),
        "ATTENDEE;CN=" + icsText(data.get("name")) + ":mailto:" + data.get("email"),
        "STATUS:TENTATIVE",
        "END:VEVENT",
        "END:VCALENDAR",
      ].join("\r\n");

      var filename = "prescrivio-meeting-" + data.get("date") + ".ics";
      saved = { text: ics, name: filename };
      downloadIcs(ics, filename);

      if (gcalLink) {
        gcalLink.href =
          "https://calendar.google.com/calendar/render?action=TEMPLATE" +
          "&text=" + encodeURIComponent(subject) +
          "&dates=" + fmt(start) + "/" + fmt(end) +
          "&details=" + encodeURIComponent(description) +
          "&location=" + encodeURIComponent(location);
      }
      if (mailLink) {
        mailLink.href =
          "mailto:" + ((window.PRESCRIVIO || {}).bookingEmail || "") +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(description);
      }
      if (summaryEl) {
        summaryEl.textContent = pretty + " · " + duration + " minutes · " + format;
      }

      if (fields) fields.style.display = "none";
      $$(".form-actions", form).forEach(function (el) { el.style.display = "none"; });
      if (result) {
        result.hidden = false;
        result.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }

      if (formEndpoint) {
        fetch(formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } }).catch(function () {});
      }
    });

    if (icsBtn) {
      icsBtn.addEventListener("click", function () {
        if (saved) downloadIcs(saved.text, saved.name);
      });
    }
  });

  /* --------------------------------------------------------- Cookie notice */
  var cookie = $(".cookie");
  if (cookie) {
    var key = "prescrivio-cookie-consent";
    var stored = null;
    try { stored = window.localStorage.getItem(key); } catch (err) { stored = "1"; }
    if (!stored) {
      window.setTimeout(function () { cookie.classList.add("is-visible"); }, 1200);
    }
    $$("[data-cookie]", cookie).forEach(function (btn) {
      btn.addEventListener("click", function () {
        try { window.localStorage.setItem(key, btn.getAttribute("data-cookie")); } catch (err) {}
        cookie.classList.remove("is-visible");
      });
    });
  }

  /* --------------------------------------------------------- Service filter nav */
  var subnavLinks = $$(".subnav a[href^='#']");
  if (subnavLinks.length && "IntersectionObserver" in window) {
    var sections = subnavLinks.map(function (a) {
      return document.getElementById(a.getAttribute("href").slice(1));
    }).filter(Boolean);
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        subnavLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* --------------------------------------------------------- Year in footer */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
