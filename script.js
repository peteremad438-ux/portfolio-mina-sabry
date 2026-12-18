(function () {
        /* header height for hero overlap */
        var top = document.querySelector(".top");
        function hh() {
          document.documentElement.style.setProperty(
            "--hh",
            top.offsetHeight + "px",
          );
        }
        hh();
        if ("ResizeObserver" in window) new ResizeObserver(hh).observe(top);
        else window.addEventListener("resize", hh);
        if (document.fonts && document.fonts.ready)
          document.fonts.ready.then(hh);

        /* mobile menu */
        var menu = document.getElementById("menu");
        var nav = document.getElementById("nav");
        function closeMenu() {
          nav.classList.remove("open");
          menu.setAttribute("aria-expanded", "false");
        }
        menu.addEventListener("click", function () {
          var o = nav.classList.toggle("open");
          menu.setAttribute("aria-expanded", o ? "true" : "false");
        });
        nav.addEventListener("click", function (e) {
          if (e.target.closest("a")) closeMenu();
        });
        document.addEventListener("click", function (e) {
          if (!e.target.closest(".bar")) closeMenu();
        });
        window.addEventListener("resize", closeMenu);

        /* active nav link */
        var navLinks = document.querySelectorAll("nav a[href^='#']");
        var sections = document.querySelectorAll("main section[id]");
        function activate(id) {
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === "#" + id,
            );
          });
        }
        if ("IntersectionObserver" in window) {
          var observer = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) activate(entry.target.id);
              });
            },
            { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 },
          );
          sections.forEach(function (section) {
            observer.observe(section);
          });
        }

        /* scroll progress + back to top (one rAF-throttled handler) */
        var bar = document.getElementById("bar");
        var totop = document.getElementById("totop");
        var tick = false;
        var lastY = 0;
        var hero = document.querySelector(".hero");
        var calm = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        function onScroll() {
          var y = window.scrollY || document.documentElement.scrollTop;
          if (
            y > 240 &&
            y > lastY + 6 &&
            !nav.classList.contains("open") &&
            !(lb && lb.classList.contains("open"))
          )
            top.classList.add("hide");
          else if (y < lastY - 6 || y < 120) top.classList.remove("hide");
          lastY = y;
          if (!calm) {
            var hp = Math.min(1, Math.max(0, y / (hero.offsetHeight || 1)));
            hero.style.setProperty("--hp", hp.toFixed(3));
          }
          var max = document.documentElement.scrollHeight - window.innerHeight;
          var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
          bar.style.transform = "scaleX(" + p + ")";
          totop.classList.toggle("show", y > 600);
          if (max > 0 && y >= max - 4) activate("contact");
        }
        window.addEventListener(
          "scroll",
          function () {
            if (tick) return;
            tick = true;
            requestAnimationFrame(function () {
              tick = false;
              onScroll();
            });
          },
          { passive: true },
        );
        window.addEventListener("resize", onScroll);
        onScroll();
        totop.addEventListener("click", function () {
          window.scrollTo({ top: 0, behavior: "smooth" });
        });

        /* certificate lightbox */
        var lb = document.getElementById("lb");
        var lbImg = document.getElementById("lbImg");
        var lbClose = document.getElementById("lbClose");
        var lastFocus = null;
        function openLb(img, trigger) {
          lastFocus = trigger;
          lbImg.src = img.currentSrc || img.src;
          lbImg.alt = img.alt;
          lb.scrollTop = 0;
          lb.classList.add("open");
          lb.setAttribute("aria-hidden", "false");
          document.body.style.overflow = "hidden";
          lbClose.focus();
        }
        function closeLb() {
          if (!lb.classList.contains("open")) return;
          lb.classList.remove("open");
          lb.setAttribute("aria-hidden", "true");
          document.body.style.overflow = "";
          if (lastFocus) lastFocus.focus();
        }
        document.querySelectorAll(".cert .shot").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var img = btn.querySelector("img");
            if (!img || !img.complete || !img.naturalWidth) return;
            openLb(img, btn);
          });
        });
        lb.addEventListener("click", function (e) {
          if (e.target !== lbImg) closeLb();
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape") {
            closeLb();
            closeMenu();
          }
          if (e.key === "Tab" && lb.classList.contains("open")) {
            e.preventDefault();
            lbClose.focus();
          }
        });

        /* beam example */
        (function () {
          var root = document.getElementById("case");
          if (!root) return;
          var NS = "http://www.w3.org/2000/svg";
          var X0 = 40,
            X1 = 600,
            W = X1 - X0;
          var inL = document.getElementById("inL");
          var inW = document.getElementById("inW");
          var inP = document.getElementById("inP");
          var loads = document.getElementById("loads");
          function $(id) {
            return document.getElementById(id);
          }
          function mk(name, attrs) {
            var e = document.createElementNS(NS, name);
            for (var k in attrs) e.setAttribute(k, attrs[k]);
            return e;
          }
          function f(n, d) {
            return n.toFixed(d === undefined ? 1 : d);
          }
          function render() {
            var L = +inL.value,
              w = +inW.value,
              P = +inP.value;
            var RA = (w * L) / 2 + P / 2;
            var Mmax = (w * L * L) / 8 + (P * L) / 4;
            $("oL").textContent = f(L) + " m";
            $("oW").textContent = f(w, 0) + " kN/m";
            $("oP").textContent = f(P, 0) + " kN";
            $("sR").textContent = f(RA);
            $("sV").textContent = f(RA);
            $("sM").textContent = f(Mmax);
            $("tDim").textContent = "L = " + f(L) + " m";

            /* loads */
            while (loads.firstChild) loads.removeChild(loads.firstChild);
            var mid = X0 + W / 2;
            if (w > 0) {
              var h = 14 + (w / 50) * 24,
                yTop = 68 - h,
                i,
                x;
              loads.appendChild(
                mk("line", {
                  class: "udl",
                  x1: X0,
                  x2: X1,
                  y1: yTop,
                  y2: yTop,
                }),
              );
              for (i = 0; i <= 20; i++) {
                x = X0 + i * 28;
                loads.appendChild(
                  mk("line", { class: "udl", x1: x, x2: x, y1: yTop, y2: 62 }),
                );
                loads.appendChild(
                  mk("polygon", {
                    class: "udl-h",
                    points: x - 3.5 + ",61 " + (x + 3.5) + ",61 " + x + ",71",
                  }),
                );
              }
              $("tW").textContent = "w = " + f(w, 0) + " kN/m";
              $("tW").setAttribute("y", Math.max(14, yTop - 8));
            } else $("tW").textContent = "";
            if (P > 0) {
              loads.appendChild(
                mk("line", { class: "pl", x1: mid, x2: mid, y1: 24, y2: 62 }),
              );
              loads.appendChild(
                mk("polygon", {
                  class: "pl-h",
                  points: mid - 6 + ",59 " + (mid + 6) + ",59 " + mid + ",71",
                }),
              );
              $("tP").textContent = "P = " + f(P, 0) + " kN";
            } else $("tP").textContent = "";

            /* shear diagram */
            var base = 214,
              sv = RA > 0 ? 36 / RA : 0;
            function px(xl) {
              return X0 + (xl / L) * W;
            }
            var vp = [
              [0, RA],
              [L / 2, P / 2],
              [L / 2, -P / 2],
              [L, -RA],
            ];
            var vs = vp.map(function (p) {
              return f(px(p[0])) + "," + f(base - p[1] * sv);
            });
            $("vLine").setAttribute("d", "M" + vs.join(" L"));
            $("vArea").setAttribute(
              "d",
              "M" +
                X0 +
                "," +
                base +
                " L" +
                vs.join(" L") +
                " L" +
                X1 +
                "," +
                base +
                " Z",
            );
            $("tVa").textContent = "+" + f(RA);
            $("tVb").textContent = "\u2212" + f(RA);
            $("tVa").setAttribute(
              "y",
              base - RA * sv - 6 < 172 ? 172 : base - RA * sv - 6,
            );
            $("tVb").setAttribute("y", base + RA * sv + 16);

            /* moment diagram (sagging plotted downward) */
            var b2 = 300,
              sm = Mmax > 0 ? 62 / Mmax : 0,
              N = 60,
              ms = [],
              k,
              xl,
              M;
            for (k = 0; k <= N; k++) {
              xl = (L * k) / N;
              M =
                RA * xl -
                (w * xl * xl) / 2 -
                (xl > L / 2 ? P * (xl - L / 2) : 0);
              ms.push(f(px(xl)) + "," + f(b2 + M * sm));
            }
            $("mLine").setAttribute("d", "M" + ms.join(" L"));
            $("mArea").setAttribute(
              "d",
              "M" +
                X0 +
                "," +
                b2 +
                " L" +
                ms.join(" L") +
                " L" +
                X1 +
                "," +
                b2 +
                " Z",
            );
            $("tM").textContent = "Mmax = " + f(Mmax) + " kN\u00b7m at midspan";
            $("tM").setAttribute("y", b2 + Mmax * sm + 18);

            $("beamSvg").setAttribute(
              "aria-label",
              "Simply supported beam, span " +
                f(L) +
                " metres, uniform load " +
                f(w, 0) +
                " kilonewtons per metre, point load " +
                f(P, 0) +
                " kilonewtons at midspan. Reactions " +
                f(RA) +
                " kilonewtons each, maximum moment " +
                f(Mmax) +
                " kilonewton metres.",
            );
          }
          [inL, inW, inP].forEach(function (el) {
            el.addEventListener("input", render);
          });
          render();
          if ("IntersectionObserver" in window) {
            var lio = new IntersectionObserver(
              function (en) {
                if (en[0].isIntersecting) {
                  root.classList.add("live");
                  lio.disconnect();
                }
              },
              { threshold: 0.25 },
            );
            lio.observe(root);
          } else root.classList.add("live");
        })();

        /* rotating role */
        var role = document.getElementById("role");
        if (role && !calm) {
          var roles = [
            "Civil Engineer",
            "Site Engineering Intern",
            "Ain Shams Student",
          ];
          var ri = 0;
          setInterval(function () {
            if (document.hidden) return;
            role.classList.add("out");
            setTimeout(function () {
              ri = (ri + 1) % roles.length;
              role.textContent = roles[ri];
              role.classList.add("pre");
              role.classList.remove("out");
              void role.offsetWidth;
              role.classList.remove("pre");
            }, 350);
          }, 3200);
        }

        /* intro curtain */
        var curtain = document.getElementById("curtain");
        var readyDone = false;
        function ready() {
          if (readyDone) return;
          readyDone = true;
          document.body.classList.add("ready");
        }
        if (calm) {
          ready();
        } else {
          setTimeout(function () {
            curtain.classList.add("go");
            setTimeout(ready, 450);
            setTimeout(function () {
              curtain.style.display = "none";
            }, 1300);
          }, 650);
          setTimeout(ready, 3000);
        }

        /* reveal on scroll */
        var still = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        if ("IntersectionObserver" in window && !still) {
          var io = new IntersectionObserver(
            function (entries) {
              entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                var t = en.target;
                t.classList.add("show");
                if (t.classList.contains("head")) t.classList.add("line");
                io.unobserve(t);
                t.addEventListener("transitionend", function h(ev) {
                  if (ev.target !== t || ev.propertyName !== "transform")
                    return;
                  t.removeEventListener("transitionend", h);
                  t.classList.remove("rv", "show", "rv-l", "rv-r", "rv-s");
                  t.style.removeProperty("--d");
                });
              });
            },
            { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
          );
          document
            .querySelectorAll(
              ".head, .about-grid > *, .path li, .case, .sub, .cards2 .card, .skills .card, .cert, .cbox",
            )
            .forEach(function (el) {
              var i = Array.prototype.indexOf.call(el.parentNode.children, el);
              el.style.setProperty("--d", (i % 4) * 90 + "ms");
              el.classList.add("rv");
              if (el.matches(".about-grid > *"))
                el.classList.add(i === 0 ? "rv-l" : "rv-r");
              else if (
                el.matches(".case, .cards2 .card, .skills .card, .cert, .cbox")
              )
                el.classList.add("rv-s");
              io.observe(el);
            });
        }
      })();
