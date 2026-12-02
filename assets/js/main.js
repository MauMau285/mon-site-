(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Année courante dans le pied de page */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* Menu mobile */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var reveals = document.querySelectorAll(".reveal");

  if (reduceMotion) {
    /* Accessibilité : aucun mouvement, tout le contenu est visible immédiatement */
    reveals.forEach(function (el) {
      el.classList.add("visible");
    });
  } else {
    /* Délai d'apparition en cascade optionnel (data-delay en ms) */
    reveals.forEach(function (el) {
      var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
      if (delay > 0) {
        el.style.transitionDelay = delay + "ms";
      }
    });

    /* Révélation au moment où l'élément entre dans le champ visuel.
       Fonctionne aussi bien à la roulette (desktop) qu'au défilement tactile (mobile),
       puisque IntersectionObserver réagit au défilement de la page quel que soit le périphérique d'entrée. */
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    reveals.forEach(function (el) {
      observer.observe(el);
    });

    /* Compteurs animés des statistiques */
    var counters = document.querySelectorAll(".stat-value[data-count]");
    var counterObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          obs.unobserve(el);
          var target = parseInt(el.getAttribute("data-count"), 10);
          var duration = 1400;
          var start = null;
          function step(now) {
            if (start === null) start = now;
            var progress = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = String(Math.round(eased * target));
            if (progress < 1) {
              window.requestAnimationFrame(step);
            }
          }
          window.requestAnimationFrame(step);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(function (el) {
      counterObserver.observe(el);
    });

    /* Parallaxe léger sur les sections [data-parallax] :
       la variable --py pilote le ::before de fond, au défilement (roulette ou tactile). */
    var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
    var ticking = false;

    function updateParallax() {
      ticking = false;
      var viewportHeight = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0.2;
        var rect = el.getBoundingClientRect();
        var offset = (rect.top + rect.height / 2 - viewportHeight / 2) * speed;
        el.style.setProperty("--py", offset.toFixed(1) + "px");
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateParallax();
  }

  /* Camions de l'accueil : au survol (souris) ou au focus clavier, le camion
     se colore et avance ; sur tactile, un appui active le camion. */
  var truckItems = Array.prototype.slice.call(document.querySelectorAll(".truck-item"));
  truckItems.forEach(function (item) {
    item.addEventListener("touchstart", function () {
      var wasActive = item.classList.contains("active");
      truckItems.forEach(function (el) {
        el.classList.remove("active");
      });
      if (!wasActive) {
        item.classList.add("active");
      }
    }, { passive: true });
  });

  /* Formulaire de contact (démonstration côté client) */
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");
  if (form && status) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        status.textContent = "Merci de remplir les champs obligatoires (nom, e-mail, message).";
        status.classList.add("error");
        return;
      }
      status.classList.remove("error");
      status.textContent = "Merci ! Votre demande a bien été envoyée. Réponse sous 2 h ouvrées.";
      form.reset();
    });
  }
})();
