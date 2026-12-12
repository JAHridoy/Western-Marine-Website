(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.getElementById("header");
  var progress = document.querySelector(".progress > span");
  var heroImg = document.querySelector(".hero-media img");
  var hero = document.querySelector(".hero");
  var menuBtn = document.getElementById("menuBtn");
  var panel = document.getElementById("navPanel");
  var main = document.getElementById("main");
  var footer = document.querySelector(".site-footer");
  var dock = document.querySelector(".dock");
  var lenis = null;
  var menuToken = 0;

  function scrollY() {
    return lenis ? lenis.scroll : window.scrollY || window.pageYOffset || 0;
  }

  function onScroll(progressValue) {
    var y = scrollY();
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = typeof progressValue === "number" ? progressValue : (max > 0 ? y / max : 0);
    if (progress) progress.style.transform = "scaleX(" + p + ")";
    if (header) header.classList.toggle("is-shrunk", y > 16);
    document.documentElement.classList.toggle("scrolled", y > 280);
    if (!reduce && heroImg && hero) {
      var cap = hero.offsetHeight * 0.12;
      var shift = Math.min(y * 0.16, cap);
      heroImg.style.transform = "translate3d(0," + shift.toFixed(2) + "px,0) scale(1.04)";
    }
  }

  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false
    });
    lenis.on("scroll", function (e) { onScroll(e.progress); });
    function raf(t) {
      lenis.raf(t);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  } else {
    window.addEventListener("scroll", function () { onScroll(); }, { passive: true });
  }
  onScroll(0);

  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (!id || id === "#") return;
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (panel && panel.classList.contains("is-open")) closeMenu(false);
    if (lenis) lenis.scrollTo(target, { offset: -84, duration: reduce ? 0 : 1.05 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", id);
  });

  function focusables(root) {
    return Array.prototype.filter.call(
      root.querySelectorAll('a[href], button:not([disabled])'),
      function (el) { return el.offsetParent !== null || el === document.activeElement; }
    );
  }

  function openMenu() {
    if (!panel || !menuBtn) return;
    menuToken++;
    panel.hidden = false;
    header.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("menu-open");
    if (main) main.inert = true;
    if (footer) footer.inert = true;
    if (lenis) lenis.stop();
    requestAnimationFrame(function () {
      panel.classList.add("is-open");
      var first = panel.querySelector("nav a");
      if (first) first.focus();
    });
  }

  function closeMenu(restoreFocus) {
    if (!panel || !menuBtn || !panel.classList.contains("is-open")) return;
    var token = ++menuToken;
    panel.classList.remove("is-open");
    header.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("menu-open");
    if (main) main.inert = false;
    if (footer) footer.inert = false;
    if (lenis) lenis.start();
    if (restoreFocus !== false) menuBtn.focus();
    var finish = function () {
      if (token !== menuToken) return;
      panel.hidden = true;
    };
    panel.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 450);
  }

  if (menuBtn && panel) {
    menuBtn.addEventListener("click", function () {
      if (panel.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
    var wide = window.matchMedia("(min-width: 1081px)");
    var onWide = function (e) { if (e.matches) closeMenu(false); };
    if (wide.addEventListener) wide.addEventListener("change", onWide);
    document.addEventListener("keydown", function (e) {
      if (!panel.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== "Tab") return;
      var items = focusables(panel);
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".prod"));
  var status = document.getElementById("filterStatus");

  function applyFilter(filter) {
    var n = 0;
    cards.forEach(function (card) {
      var show = filter === "all" || card.getAttribute("data-cat") === filter;
      card.hidden = !show;
      if (show) {
        card.setAttribute("data-flip", String(n % 2));
        n++;
      }
    });
    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", chip.getAttribute("data-filter") === filter ? "true" : "false");
    });
    if (status) {
      var label = "all divisions";
      chips.forEach(function (chip) {
        if (chip.getAttribute("data-filter") === filter) label = chip.textContent.replace(/\s+/g, " ").trim();
      });
      status.textContent = filter === "all"
        ? "Showing all " + n + " divisions"
        : "Showing " + label + " · " + n + (n === 1 ? " division" : " divisions");
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      applyFilter(chip.getAttribute("data-filter"));
    });
  });
  applyFilter("all");

  var select = document.getElementById("fProduct");
  document.querySelectorAll("a.enquire").forEach(function (a) {
    a.addEventListener("click", function () {
      if (!select) return;
      var product = a.getAttribute("data-product");
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === product || select.options[i].text === product) {
          select.selectedIndex = i;
          break;
        }
      }
      select.classList.add("is-picked");
      setTimeout(function () { select.classList.remove("is-picked"); }, 1400);
      setTimeout(function () { select.focus({ preventScroll: true }); }, 700);
    });
  });

  function buildText() {
    var name = document.getElementById("fName").value.trim();
    var phone = document.getElementById("fPhone").value.trim();
    var product = select.options[select.selectedIndex].text;
    var message = document.getElementById("fMsg").value.trim();
    return {
      subject: "Website Enquiry — " + product + " — " + (name || "Customer"),
      body: "Bula Western Marine team,\n\nName: " + name + "\nPhone: " + (phone || "—") + "\nInterested in: " + product + "\n\nMessage:\n" + message + "\n\n— Sent from the Western Marine concept website"
    };
  }

  var form = document.getElementById("enquiryForm");
  var copyMsg = document.getElementById("copyMsg");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var t = buildText();
      var link = document.createElement("a");
      link.href = "mailto:sales@wm2003.com?subject=" + encodeURIComponent(t.subject) + "&body=" + encodeURIComponent(t.body);
      document.body.appendChild(link);
      link.click();
      link.remove();
      if (copyMsg) copyMsg.textContent = "Opening your email app — your enquiry is ready to send to sales@wm2003.com";
    });
    form.addEventListener("focusin", function () {
      if (dock) dock.classList.add("is-hidden");
    });
    form.addEventListener("focusout", function (e) {
      if (dock && !form.contains(e.relatedTarget)) dock.classList.remove("is-hidden");
    });
  }

  var copyBtn = document.getElementById("copyBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!form.reportValidity()) return;
      var t = buildText();
      var text = "To: sales@wm2003.com\nSubject: " + t.subject + "\n\n" + t.body;
      var done = function (ok) {
        if (!copyMsg) return;
        copyMsg.textContent = ok
          ? "Enquiry copied — paste it into any email or message."
          : "Copy failed — please email sales@wm2003.com directly.";
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else done(false);
    });
  }

  if (!reduce && "IntersectionObserver" in window) {
    var reveals = document.querySelectorAll(".reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });

    var marquee = document.querySelector(".marquee");
    if (marquee) {
      var mio = new IntersectionObserver(function (entries) {
        marquee.classList.toggle("is-off", !entries[0].isIntersecting);
      });
      mio.observe(marquee);
    }

    var counters = document.querySelectorAll("[data-count]");
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var target = +en.target.getAttribute("data-count");
        var start = null;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 900, 1);
          en.target.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  var navLinks = document.querySelectorAll(".main-nav a, .nav-panel a[href^='#']");
  var sections = [];
  navLinks.forEach(function (a) {
    var id = a.getAttribute("href");
    if (!id || id.charAt(0) !== "#") return;
    var section = document.querySelector(id);
    if (section && sections.indexOf(section) === -1) sections.push(section);
  });
  if ("IntersectionObserver" in window && sections.length) {
    var current = "";
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) current = en.target.id;
      });
      navLinks.forEach(function (a) {
        var on = a.getAttribute("href") === "#" + current;
        if (on) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0 });
    sections.forEach(function (s) { sio.observe(s); });
  }

  var openState = document.getElementById("openState");
  if (openState) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Pacific/Fiji",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (part) { map[part.type] = part.value; });
      var day = map.weekday;
      var mins = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
      var text = "";
      if (day === "Sun") text = "Sunday — call to confirm today's hours";
      else if (day === "Sat") {
        text = mins >= 480 && mins < 780
          ? "Open now · until 1:00pm Fiji time"
          : "Closed now · Saturday hours are 8:00am–1:00pm";
      } else {
        text = mins >= 480 && mins < 1020
          ? "Open now · until 5:00pm Fiji time"
          : "Closed now · weekday hours are 8:00am–5:00pm";
      }
      openState.hidden = false;
      openState.textContent = text;
    } catch (err) {
      openState.hidden = true;
    }
  }

  document.querySelectorAll(".acc-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panelId = btn.getAttribute("aria-controls");
      var acc = document.getElementById(panelId);
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      if (acc) acc.classList.toggle("is-open", !open);
    });
  });
})();
