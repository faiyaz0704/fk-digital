/* ═══════════════════════════════════════════════════════
   FK DIGITAL — INTERACTIONS
   Tier Ladder · Responsive Toggle · Blueprint Reveal
   Hero Scroll · Theme Scroll-Through
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ── Tier Ladder Transformation ──
  // On desktop: hover transforms the panel's visual register
  // On mobile/touch: tap to toggle
  // Accessibility: panels are keyboard-focusable + support Enter/Space
  const tierPanels = document.querySelectorAll('.tier-panel');

  tierPanels.forEach(function (panel) {
    // Make panel keyboard-accessible (#3)
    if (!panel.hasAttribute('tabindex')) {
      panel.setAttribute('tabindex', '0');
    }
    if (!panel.getAttribute('role')) {
      panel.setAttribute('role', 'button');
    }
    // Read the destination from data attribute (set in HTML)
    var dest = panel.getAttribute('data-href');

    // Navigate helper
    function navigatePanel() {
      if (dest) {
        window.location.href = dest;
      }
    }

    // Touch devices: tap to toggle on mobile, navigate on desktop
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;

      if (window.innerWidth <= 1024) {
        var wasActive = panel.classList.contains('is-active');
        tierPanels.forEach(function (p) { p.classList.remove('is-active'); });
        if (!wasActive) {
          panel.classList.add('is-active');
        }
      } else {
        navigatePanel();
      }
    });

    // Keyboard support: Enter/Space to navigate
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        navigatePanel();
      }
    });
  });


  // ── Responsive Toggle (Inside the Work / Theme Showcase) ──
  const responsiveToggles = document.querySelectorAll('.responsive-demo');

  responsiveToggles.forEach(function (demo) {
    const frame = demo.querySelector('.responsive-frame');
    const toggleBtns = demo.querySelectorAll('.toggle-btn');
    const dragHandle = demo.querySelector('.drag-handle');

    if (!frame) return;

    // Toggle buttons
    toggleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');

        const mode = btn.getAttribute('data-mode');
        if (mode === 'mobile') {
          frame.classList.add('is-mobile');
          frame.style.maxWidth = '375px';
        } else {
          frame.classList.remove('is-mobile');
          frame.style.maxWidth = '';
        }
      });
    });

    // Drag handle for resizing
    if (dragHandle) {
      let isDragging = false;
      let startX, startWidth;

      dragHandle.addEventListener('mousedown', function (e) {
        isDragging = true;
        startX = e.clientX;
        startWidth = frame.offsetWidth;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        e.preventDefault();
      });

      document.addEventListener('mousemove', function (e) {
        if (!isDragging) return;

        const diff = e.clientX - startX;
        const newWidth = Math.max(320, Math.min(startWidth + diff, demo.offsetWidth));
        frame.style.maxWidth = newWidth + 'px';
        frame.style.width = newWidth + 'px';

        // Update toggle button states
        toggleBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        if (newWidth <= 480) {
          toggleBtns.forEach(function (b) {
            if (b.getAttribute('data-mode') === 'mobile') {
              b.classList.add('is-active');
              b.setAttribute('aria-pressed', 'true');
            }
          });
          frame.classList.add('is-mobile');
        } else {
          toggleBtns.forEach(function (b) {
            if (b.getAttribute('data-mode') === 'desktop') {
              b.classList.add('is-active');
              b.setAttribute('aria-pressed', 'true');
            }
          });
          frame.classList.remove('is-mobile');
        }
      });

      document.addEventListener('mouseup', function () {
        if (isDragging) {
          isDragging = false;
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
        }
      });
    }
  });


  // ── Bespoke Blueprint Reveal ──
  const blueprintReveals = document.querySelectorAll('.blueprint-reveal');

  blueprintReveals.forEach(function (reveal) {
    const toggleBtns = reveal.parentElement.querySelectorAll('.blueprint-toggle-btn');

    toggleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');

        const state = btn.getAttribute('data-state');
        if (state === 'resolved') {
          reveal.classList.add('is-resolved');
        } else {
          reveal.classList.remove('is-resolved');
        }
      });
    });

    // Also support scroll-driven reveal via IntersectionObserver
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
              // Auto-reveal after a moment if visitor scrolls into view
              // But only if no toggle interaction has happened yet
              if (!reveal.dataset.interacted) {
                setTimeout(function () {
                  if (!reveal.dataset.interacted) {
                    reveal.classList.add('is-resolved');
                    toggleBtns.forEach(function (b) {
                      b.classList.remove('is-active');
                      if (b.getAttribute('data-state') === 'resolved') {
                        b.classList.add('is-active');
                      }
                    });
                  }
                }, 1500);
              }
            }
          });
        },
        { threshold: 0.5 }
      );
      observer.observe(reveal);
    }

    // Mark as interacted on any toggle click
    toggleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        reveal.dataset.interacted = 'true';
      });
    });
  });


  // ── Hero Scroll-Linked Artifact Reveal ──
  const heroArtifact = document.querySelector('.hero-artifact');

  if (heroArtifact) {
    let artifactTicking = false;

    function updateArtifact() {
      const scrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const progress = Math.min(scrollY / (viewportHeight * 0.6), 1);

      // Translate the artifact upward and increase opacity
      const translateY = 40 * (1 - progress);
      const opacity = 0.3 + (0.7 * progress);
      const scale = 0.95 + (0.05 * progress);

      heroArtifact.style.transform = 'translateY(' + translateY + 'px) scale(' + scale + ')';
      heroArtifact.style.opacity = opacity;

      artifactTicking = false;
    }

    window.addEventListener('scroll', function () {
      if (!artifactTicking) {
        requestAnimationFrame(updateArtifact);
        artifactTicking = true;
      }
    }, { passive: true });

    // Initial state
    updateArtifact();
  }


  // ── iframe auto-height ──
  // Set iframe height based on container
  document.querySelectorAll('.browser-frame-content iframe').forEach(function (iframe) {
    // Default height
    if (!iframe.style.height) {
      iframe.style.height = '500px';
    }
  });

  document.querySelectorAll('.mobile-frame-content iframe').forEach(function (iframe) {
    if (!iframe.style.height) {
      iframe.style.height = '600px';
    }
  });


  // ── Showcase Page Desktop/Mobile Toggle (#3 accessibility) ──
  document.querySelectorAll('.showcase-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-target');
      var mode = btn.getAttribute('data-mode');
      var target = document.getElementById(targetId);
      if (!target) return;

      var parentToggles = btn.parentElement ? btn.parentElement.querySelectorAll('.showcase-toggle') : [];
      parentToggles.forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      if (mode === 'mobile') {
        target.style.maxWidth = '375px';
      } else {
        target.style.maxWidth = '100%';
      }
      target.style.margin = '0 auto';
    });
  });

})();
