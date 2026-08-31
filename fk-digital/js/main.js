/* ═══════════════════════════════════════════════════════
   FK DIGITAL — MAIN JAVASCRIPT
   Navigation · Scroll Reveals · Form Validation · Smooth Scroll
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // Self-reporting script initialization (Option B): activate scroll-reveal hiding ONLY because main.js is executing
  document.documentElement.classList.add('reveal-ready');

  // ── Sticky Header ──
  const header = document.querySelector('.site-header');
  if (header) {
    let lastScroll = 0;
    let ticking = false;

    function onScroll() {
      const y = window.scrollY;
      if (y > 40) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
      lastScroll = y;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(onScroll);
        ticking = true;
      }
    }, { passive: true });
  }


  // ── Mobile Navigation ──
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.toggle('is-open');
      mobileMenu.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    mobileMenu.querySelectorAll('.mobile-menu-link').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        hamburger.classList.remove('is-open');
        mobileMenu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        hamburger.focus();
      }
    });
  }


  // ── Scroll Reveal (IntersectionObserver) ──
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -60px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback for no IntersectionObserver or reduced motion
    revealElements.forEach(function (el) {
      el.classList.add('revealed');
    });
  }


  // ── Smooth Scroll for Anchor Links ──
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 72;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerOffset - 20;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });


  // ── Active Nav Link ──
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    }
  });


  // ── Custom Combobox / Select Dropdown ──
  const customSelects = document.querySelectorAll('.custom-select');

  customSelects.forEach(function (selectEl) {
    const trigger = selectEl.querySelector('.custom-select-trigger');
    const valueDisplay = selectEl.querySelector('.custom-select-value');
    const options = Array.from(selectEl.querySelectorAll('.custom-select-option'));
    const hiddenInput = selectEl.querySelector('input[type="hidden"]') || selectEl.querySelector('.custom-select-native');
    let highlightedIndex = options.findIndex(function (opt) { return opt.classList.contains('is-selected'); });
    if (highlightedIndex === -1) highlightedIndex = 0;

    function openDropdown() {
      customSelects.forEach(function (other) {
        if (other !== selectEl) {
          other.classList.remove('is-open');
          const t = other.querySelector('.custom-select-trigger');
          if (t) t.setAttribute('aria-expanded', 'false');
        }
      });
      selectEl.classList.add('is-open');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
      highlightOption(highlightedIndex);
    }

    function closeDropdown() {
      selectEl.classList.remove('is-open');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    }

    function highlightOption(index) {
      if (index < 0 || index >= options.length) return;
      options.forEach(function (opt, i) {
        if (i === index) {
          opt.classList.add('is-highlighted');
          if (opt.id && trigger) trigger.setAttribute('aria-activedescendant', opt.id);
          opt.scrollIntoView({ block: 'nearest' });
        } else {
          opt.classList.remove('is-highlighted');
        }
      });
      highlightedIndex = index;
    }

    function selectOption(index) {
      if (index < 0 || index >= options.length) return;
      const opt = options[index];
      const val = opt.getAttribute('data-value');
      const label = opt.querySelector('.option-label') ? opt.querySelector('.option-label').textContent.trim() : opt.textContent.trim();

      options.forEach(function (o, i) {
        const isSel = (i === index);
        o.classList.toggle('is-selected', isSel);
        o.setAttribute('aria-selected', isSel ? 'true' : 'false');
      });

      if (valueDisplay) {
        valueDisplay.textContent = label;
      }

      if (hiddenInput) {
        hiddenInput.value = val;
        hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
      }

      const group = selectEl.closest('.form-group');
      if (group && group.classList.contains('has-error')) {
        group.classList.remove('has-error');
      }

      closeDropdown();
      if (trigger) trigger.focus();
    }

    if (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        if (selectEl.classList.contains('is-open')) {
          closeDropdown();
        } else {
          openDropdown();
        }
      });

      trigger.addEventListener('keydown', function (e) {
        const isOpen = selectEl.classList.contains('is-open');

        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            if (!isOpen) {
              openDropdown();
            } else {
              highlightOption(Math.min(highlightedIndex + 1, options.length - 1));
            }
            break;

          case 'ArrowUp':
            e.preventDefault();
            if (!isOpen) {
              openDropdown();
            } else {
              highlightOption(Math.max(highlightedIndex - 1, 0));
            }
            break;

          case 'Home':
          case 'PageUp':
            if (isOpen) {
              e.preventDefault();
              highlightOption(0);
            }
            break;

          case 'End':
          case 'PageDown':
            if (isOpen) {
              e.preventDefault();
              highlightOption(options.length - 1);
            }
            break;

          case 'Enter':
          case ' ':
            e.preventDefault();
            if (!isOpen) {
              openDropdown();
            } else {
              selectOption(highlightedIndex);
            }
            break;

          case 'Escape':
            if (isOpen) {
              e.preventDefault();
              closeDropdown();
            }
            break;

          case 'Tab':
            if (isOpen) {
              closeDropdown();
            }
            break;
        }
      });
    }

    options.forEach(function (opt, index) {
      opt.addEventListener('click', function (e) {
        e.stopPropagation();
        selectOption(index);
      });

      opt.addEventListener('mouseenter', function () {
        highlightOption(index);
      });
    });
  });

  // Global click outside to close dropdowns
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.custom-select')) {
      document.querySelectorAll('.custom-select.is-open').forEach(function (s) {
        s.classList.remove('is-open');
        const trig = s.querySelector('.custom-select-trigger');
        if (trig) trig.setAttribute('aria-expanded', 'false');
      });
    }
  });


  // ── Form Validation ──
  document.querySelectorAll('.diagnostic-form, form').forEach(function (form) {
    const successEl = form.parentElement ? form.parentElement.querySelector('.form-success') : null;
    const directSuccess = form.querySelector('.form-success');

    // Real-time validation on blur / change
    form.querySelectorAll('.form-input, .form-textarea, .form-select, input[type="hidden"]').forEach(function (input) {
      input.addEventListener('blur', function () {
        validateField(this);
      });
      input.addEventListener('input', function () {
        const group = this.closest('.form-group');
        if (group && group.classList.contains('has-error')) {
          group.classList.remove('has-error');
        }
      });
      input.addEventListener('change', function () {
        const group = this.closest('.form-group');
        if (group && group.classList.contains('has-error')) {
          group.classList.remove('has-error');
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let isValid = true;
      const fields = form.querySelectorAll('[required]');

      fields.forEach(function (field) {
        if (!validateField(field)) {
          isValid = false;
        }
      });

      if (isValid) {
        form.style.display = 'none';
        if (successEl) {
          successEl.classList.add('is-visible');
        } else if (directSuccess) {
          directSuccess.style.display = 'block';
        }
      }
    });
  });

  function validateField(field) {
    const group = field.closest('.form-group');
    if (!group) return true;

    const value = field.value.trim();
    const isRequired = field.hasAttribute('required');
    let valid = true;

    if (isRequired && !value) {
      valid = false;
    }

    // URL validation (basic)
    if (field.type === 'url' && value) {
      const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i;
      if (!urlPattern.test(value)) {
        valid = false;
      }
    }

    // Email validation
    if (field.type === 'email' && value) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        valid = false;
      }
    }

    if (valid) {
      group.classList.remove('has-error');
    } else {
      group.classList.add('has-error');
    }

    return valid;
  }


  // ── Set current year in footer ──
  document.querySelectorAll('.current-year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });


  // ── Page Transition Fade-Out (#7) ──
  // On internal navigation, fade body out then navigate
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;

    var href = link.getAttribute('href');
    // Skip anchors, external, mailto, tel, javascript
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
    // Skip links that open in new tab
    if (link.target === '_blank') return;
    // Skip if cmd/ctrl held (user wants new tab)
    if (e.metaKey || e.ctrlKey) return;
    // Only handle same-origin .html links
    if (!href.endsWith('.html') && !href.includes('.html#')) return;

    e.preventDefault();
    document.body.style.transition = 'opacity 0.25s ease';
    document.body.style.opacity = '0';

    setTimeout(function () {
      window.location.href = href;
    }, 260);
  });

})();
