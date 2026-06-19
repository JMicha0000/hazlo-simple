(() => {
  'use strict';

  const doc = document;
  const body = doc.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const clamp = (min, value, max) => Math.min(Math.max(value, min), max);
  const lerp = (start, end, factor) => start + (end - start) * factor;

  body.classList.add('is-loading');

  // Preloader
  const preloader = doc.querySelector('[data-preloader]');
  const preloaderCount = doc.querySelector('[data-preloader-count]');
  const preloaderBar = doc.querySelector('[data-preloader-bar]');

  const closePreloader = () => {
    if (!preloader) {
      body.classList.remove('is-loading');
      return;
    }
    if (preloaderCount) preloaderCount.textContent = '100';
    if (preloaderBar) preloaderBar.style.transform = 'scaleX(1)';
    preloader.classList.add('is-done', 'is-hidden');
    window.setTimeout(() => {
      body.classList.remove('is-loading');
    }, reduceMotion ? 0 : 900);
  };

  if (!preloader || reduceMotion) {
    closePreloader();
  } else {
    const start = performance.now();
    const duration = 1250;
    const animateLoader = (now) => {
      const raw = clamp(0, (now - start) / duration, 1);
      const progress = 1 - Math.pow(1 - raw, 3);
      const value = Math.floor(progress * 100);
      if (preloaderCount) preloaderCount.textContent = String(value).padStart(3, '0');
      if (preloaderBar) preloaderBar.style.transform = `scaleX(${progress})`;
      if (raw < 1) requestAnimationFrame(animateLoader);
      else window.setTimeout(closePreloader, 150);
    };
    requestAnimationFrame(animateLoader);
  }

  // Header
  const header = doc.querySelector('[data-header]');
  let previousY = window.scrollY;
  let headerFrame = null;
  const updateHeader = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 28);
    if (y > 520 && y > previousY + 7 && !body.classList.contains('is-menu-open')) {
      header?.classList.add('is-hidden');
    } else if (y < previousY - 7 || y < 520) {
      header?.classList.remove('is-hidden');
    }
    previousY = y;
    headerFrame = null;
  };
  window.addEventListener('scroll', () => {
    if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
  }, { passive: true });
  updateHeader();

  // Mobile menu with basic focus management
  const menuToggle = doc.querySelector('.menu-toggle');
  const menuOverlay = doc.querySelector('.menu-overlay');
  const menuClose = doc.querySelector('[data-menu-close]');
  let lastFocused = null;

  const getMenuFocusable = () => menuOverlay
    ? [...menuOverlay.querySelectorAll('a[href], button:not([disabled])')]
    : [];

  const setMenu = (open) => {
    if (!menuToggle || !menuOverlay) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuOverlay.setAttribute('aria-hidden', String(!open));
    menuOverlay.classList.toggle('is-open', open);
    body.classList.toggle('is-menu-open', open);
    header?.classList.remove('is-hidden');
    if (open) {
      lastFocused = doc.activeElement;
      window.setTimeout(() => getMenuFocusable()[0]?.focus(), 180);
    } else if (lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
    }
  };

  menuToggle?.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  menuClose?.addEventListener('click', () => setMenu(false));
  menuOverlay?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
    if (event.key === 'Tab' && menuOverlay?.classList.contains('is-open')) {
      const items = getMenuFocusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Custom cursor
  const cursor = doc.querySelector('[data-cursor]');
  const cursorLabel = doc.querySelector('[data-cursor-label]');
  let mouseX = -120;
  let mouseY = -120;
  let cursorX = -120;
  let cursorY = -120;

  if (cursor && finePointer && !reduceMotion) {
    window.addEventListener('pointermove', (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursor.classList.add('is-visible');
    }, { passive: true });
    window.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
    doc.querySelectorAll('a, button, [data-cursor-text], [data-tilt-card]').forEach((target) => {
      target.addEventListener('pointerenter', () => {
        cursor.classList.add('is-active');
        if (cursorLabel) cursorLabel.textContent = target.getAttribute('data-cursor-text') || (target.tagName === 'A' ? 'ABRIR' : 'CLICK');
      });
      target.addEventListener('pointerleave', () => {
        cursor.classList.remove('is-active');
        if (cursorLabel) cursorLabel.textContent = 'MORDER';
      });
    });
    const renderCursor = () => {
      cursorX = lerp(cursorX, mouseX, .18);
      cursorY = lerp(cursorY, mouseY, .18);
      cursor.style.transform = `translate3d(${cursorX - cursor.offsetWidth / 2}px, ${cursorY - cursor.offsetHeight / 2}px, 0)`;
      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);
  }

  // Magnetic buttons
  if (finePointer && !reduceMotion) {
    doc.querySelectorAll('.magnetic').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        element.style.transform = `translate3d(${dx * .13}px, ${dy * .13}px, 0)`;
      });
      element.addEventListener('pointerleave', () => {
        element.style.transform = 'translate3d(0,0,0)';
      });
    });
  }

  // Hero parallax + scroll assembly
  const hero = doc.querySelector('.hero');
  const burger = doc.querySelector('[data-hero-burger]');
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  hero?.addEventListener('pointermove', (event) => {
    if (!finePointer || reduceMotion) return;
    const rect = hero.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - .5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - .5) * 2;
  });
  hero?.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  if (burger && !reduceMotion) {
    const renderHero = () => {
      currentX = lerp(currentX, targetX, .055);
      currentY = lerp(currentY, targetY, .055);
      const rect = hero?.getBoundingClientRect();
      const progress = rect ? clamp(0, -rect.top / Math.max(rect.height, 1), 1) : 0;
      const floatY = Math.sin(performance.now() * .00135) * 7;
      burger.classList.toggle('is-exploded', progress > .035 || window.innerWidth < 900);
      burger.style.transform = `translate3d(calc(-50% + ${currentX * 20}px), calc(-43% + ${currentY * 14 + floatY - progress * 32}px), 0) rotateX(${-currentY * 5}deg) rotateY(${currentX * 7}deg) rotateZ(${currentX * 1.2}deg) scale(${1 - progress * .045})`;
      requestAnimationFrame(renderHero);
    };
    requestAnimationFrame(renderHero);
  }

  // Reveal on scroll
  const revealItems = [...doc.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: '0px 0px -7% 0px' });
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Featured tilt
  const tiltCard = doc.querySelector('[data-tilt-card]');
  if (tiltCard && finePointer && !reduceMotion) {
    tiltCard.addEventListener('pointermove', (event) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      tiltCard.style.transform = `perspective(1400px) rotateX(${-y * 3.5}deg) rotateY(${x * 4.5}deg)`;
      tiltCard.style.boxShadow = `${13 - x * 12}px ${13 - y * 12}px 0 var(--ink)`;
    });
    tiltCard.addEventListener('pointerleave', () => {
      tiltCard.style.transform = '';
      tiltCard.style.boxShadow = '';
    });
  }

  // Drag rail
  const rail = doc.querySelector('[data-drag-scroll]');
  const railProgress = doc.querySelector('[data-rail-progress]');
  if (rail) {
    let dragging = false;
    let startX = 0;
    let startScroll = 0;

    const updateRailProgress = () => {
      const max = Math.max(1, rail.scrollWidth - rail.clientWidth);
      const progress = clamp(0, rail.scrollLeft / max, 1);
      if (railProgress) railProgress.style.transform = `scaleX(${.25 + progress * .75})`;
    };

    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add('is-dragging');
      rail.setPointerCapture?.(event.pointerId);
    });
    rail.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      rail.scrollLeft = startScroll - (event.clientX - startX) * 1.2;
    });
    const stopDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove('is-dragging');
      if (rail.hasPointerCapture?.(event.pointerId)) rail.releasePointerCapture(event.pointerId);
    };
    rail.addEventListener('pointerup', stopDrag);
    rail.addEventListener('pointercancel', stopDrag);
    rail.addEventListener('scroll', updateRailProgress, { passive: true });
    rail.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') rail.scrollBy({ left: rail.clientWidth * .65, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (event.key === 'ArrowLeft') rail.scrollBy({ left: -rail.clientWidth * .65, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    updateRailProgress();
  }

  // Video controls and visibility pause
  const video = doc.querySelector('[data-experience-video]');
  const videoToggle = doc.querySelector('[data-video-toggle]');
  const videoSound = doc.querySelector('[data-video-sound]');
  const videoLabel = doc.querySelector('[data-video-label]');
  const soundLabel = doc.querySelector('[data-sound-label]');

  const syncVideoUI = () => {
    if (!video) return;
    const isPlaying = !video.paused;
    if (videoLabel) videoLabel.textContent = isPlaying ? 'Pausar vídeo' : 'Reproducir experiencia';
    if (videoToggle) videoToggle.setAttribute('aria-label', isPlaying ? 'Pausar vídeo' : 'Reproducir vídeo');
    if (videoToggle?.querySelector('b')) videoToggle.querySelector('b').textContent = isPlaying ? 'Ⅱ' : '▶';
    if (soundLabel) soundLabel.textContent = video.muted ? 'Activar sonido' : 'Silenciar vídeo';
    if (videoSound) videoSound.setAttribute('aria-label', video.muted ? 'Activar sonido' : 'Silenciar vídeo');
  };

  videoToggle?.addEventListener('click', async () => {
    if (!video) return;
    try {
      if (video.paused) await video.play();
      else video.pause();
    } catch (_) {
      // Playback may be blocked; the control stays available for another attempt.
    }
    syncVideoUI();
  });

  videoSound?.addEventListener('click', async () => {
    if (!video) return;
    video.muted = !video.muted;
    if (video.paused) {
      try { await video.play(); } catch (_) { /* no-op */ }
    }
    syncVideoUI();
  });

  video?.addEventListener('play', syncVideoUI);
  video?.addEventListener('pause', syncVideoUI);
  syncVideoUI();

  if (video && 'IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(async (entry) => {
        if (entry.isIntersecting && entry.intersectionRatio > .55 && !reduceMotion) {
          try { await video.play(); } catch (_) { /* Autoplay can be blocked. */ }
        } else if (!entry.isIntersecting || entry.intersectionRatio < .18) {
          video.pause();
        }
        syncVideoUI();
      });
    }, { threshold: [0, .18, .55, 1] });
    videoObserver.observe(video);
  }

  // Menu page filtering
  const filterButtons = [...doc.querySelectorAll('[data-filter]')];
  const menuItems = [...doc.querySelectorAll('[data-category]')];
  if (filterButtons.length && menuItems.length) {
    const applyFilter = (category) => {
      filterButtons.forEach((button) => {
        const active = button.dataset.filter === category;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      menuItems.forEach((item) => {
        item.hidden = category !== 'all' && item.dataset.category !== category;
      });
    };
    filterButtons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all')));
    applyFilter('all');
  }


  // Cinematic modules adapted from RoboNuggets (MIT)
  const scrollProgress = doc.querySelector('[data-scroll-progress]');
  const cinematicStatus = doc.querySelector('[data-cinematic-status]');
  const cinematicLabel = doc.querySelector('[data-cinematic-label]');
  const cursorGlow = doc.querySelector('[data-cursor-glow]');

  // Cursor-reactive ambient glow
  if (cursorGlow && finePointer && !reduceMotion) {
    let glowTargetX = -600;
    let glowTargetY = -600;
    let glowX = -600;
    let glowY = -600;
    window.addEventListener('pointermove', (event) => {
      glowTargetX = event.clientX;
      glowTargetY = event.clientY;
      cursorGlow.classList.add('is-visible');
    }, { passive: true });
    window.addEventListener('pointerleave', () => cursorGlow.classList.remove('is-visible'));
    const renderGlow = () => {
      glowX = lerp(glowX, glowTargetX, .095);
      glowY = lerp(glowY, glowTargetY, .095);
      cursorGlow.style.transform = `translate3d(${glowX - 260}px,${glowY - 260}px,0)`;
      requestAnimationFrame(renderGlow);
    };
    requestAnimationFrame(renderGlow);
  }

  // Spotlight borders that follow the cursor
  if (finePointer && !reduceMotion) {
    doc.querySelectorAll('[data-spotlight]').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        element.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
      });
    });
  }

  // Curtain reveals
  const curtainElements = [...doc.querySelectorAll('[data-curtain]')];
  curtainElements.forEach((element) => {
    if (!element.querySelector(':scope > .cinematic-curtain-panel')) {
      const panel = doc.createElement('span');
      panel.className = 'cinematic-curtain-panel';
      panel.setAttribute('aria-hidden', 'true');
      element.appendChild(panel);
    }
  });
  if (curtainElements.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const curtainObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            window.setTimeout(() => entry.target.classList.add('is-curtain-open'), 100);
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: .2 });
      curtainElements.forEach((element) => curtainObserver.observe(element));
    } else {
      curtainElements.forEach((element) => element.classList.add('is-curtain-open'));
    }
  }

  // Text scramble — used only on short labels
  const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#&+';
  const scrambleElement = (element) => {
    if (reduceMotion || element.dataset.scrambled === 'true') return;
    const original = element.textContent.trim();
    if (!original) return;
    element.dataset.scrambled = 'true';
    element.setAttribute('aria-label', original);
    const totalFrames = Math.max(18, original.length * 2);
    let frame = 0;
    const tick = () => {
      const resolved = Math.floor((frame / totalFrames) * original.length);
      element.innerHTML = [...original].map((char, index) => {
        if (char === ' ') return ' ';
        if (index < resolved) return char;
        return `<span class="scramble-char" aria-hidden="true">${scrambleChars[Math.floor(Math.random() * scrambleChars.length)]}</span>`;
      }).join('');
      frame += 1;
      if (frame <= totalFrames) requestAnimationFrame(tick);
      else element.textContent = original;
    };
    requestAnimationFrame(tick);
  };
  const scrambleNodes = [...doc.querySelectorAll('[data-scramble]')];
  if ('IntersectionObserver' in window && !reduceMotion) {
    const scrambleObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          scrambleElement(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .65 });
    scrambleNodes.forEach((node) => scrambleObserver.observe(node));
  }

  // Kinetic marquees react to scroll direction and speed
  const kineticElements = [...doc.querySelectorAll('[data-kinetic-marquee]')];
  const kineticAnimations = kineticElements.flatMap((element) => element.getAnimations().map((animation) => ({ element, animation })));
  let kineticLastY = window.scrollY;
  let kineticVelocity = 0;
  let kineticTarget = 1;
  window.addEventListener('scroll', () => {
    const delta = window.scrollY - kineticLastY;
    kineticLastY = window.scrollY;
    kineticTarget = delta === 0 ? kineticTarget : (delta > 0 ? 1 : -1) * clamp(.7, 1 + Math.abs(delta) / 16, 3.2);
  }, { passive: true });
  const renderKinetic = () => {
    kineticVelocity = lerp(kineticVelocity, kineticTarget, .07);
    kineticAnimations.forEach(({ animation }, index) => {
      animation.playbackRate = (index % 2 ? -1 : 1) * kineticVelocity;
    });
    kineticTarget = lerp(kineticTarget, kineticTarget < 0 ? -1 : 1, .035);
    requestAnimationFrame(renderKinetic);
  };
  if (kineticAnimations.length && !reduceMotion) requestAnimationFrame(renderKinetic);

  // Scroll zoom/parallax and SVG sauce draw
  const parallaxShells = [...doc.querySelectorAll('[data-parallax-shell]')];
  const drawPath = doc.querySelector('[data-draw-path]');
  const drawSection = drawPath?.closest('section');
  let cinematicFrame = null;
  const updateCinematicScroll = () => {
    const maxScroll = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight);
    const pageProgress = clamp(0, window.scrollY / maxScroll, 1);
    if (scrollProgress) scrollProgress.style.transform = `scaleY(${pageProgress})`;

    if (!reduceMotion) {
      parallaxShells.forEach((shell) => {
        const target = shell.querySelector('[data-parallax-target]');
        if (!target) return;
        const rect = shell.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const normalized = clamp(-1, (center - window.innerHeight / 2) / window.innerHeight, 1);
        target.style.setProperty('--cinematic-y', `${normalized * -24}px`);
        target.style.setProperty('--cinematic-scale', String(1.045 - Math.abs(normalized) * .025));
      });
      if (drawPath && drawSection) {
        const rect = drawSection.getBoundingClientRect();
        const progress = clamp(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height * .65), 1);
        drawPath.style.strokeDashoffset = String(2300 * (1 - progress));
      }
    }
    cinematicFrame = null;
  };
  window.addEventListener('scroll', () => {
    if (!cinematicFrame) cinematicFrame = requestAnimationFrame(updateCinematicScroll);
  }, { passive: true });
  window.addEventListener('resize', updateCinematicScroll, { passive: true });
  updateCinematicScroll();

  // Dynamic section status pill
  const namedSections = [...doc.querySelectorAll('[data-section-name]')];
  if (cinematicStatus && cinematicLabel && namedSections.length && 'IntersectionObserver' in window) {
    const statusObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const next = visible.target.getAttribute('data-section-name') || 'HAZLO SIMPLE';
      if (cinematicLabel.textContent !== next) {
        cinematicStatus.classList.add('is-changing');
        window.setTimeout(() => {
          cinematicLabel.textContent = next;
          cinematicStatus.classList.remove('is-changing');
        }, 140);
      }
    }, { threshold: [.22, .45, .7], rootMargin: '-18% 0px -30% 0px' });
    namedSections.forEach((section) => statusObserver.observe(section));
  }

  // Particle burst on primary actions
  const burst = (event) => {
    if (reduceMotion || !finePointer) return;
    const source = event.currentTarget;
    const rect = source.getBoundingClientRect();
    const originX = event.clientX || rect.left + rect.width / 2;
    const originY = event.clientY || rect.top + rect.height / 2;
    for (let index = 0; index < 12; index += 1) {
      const particle = doc.createElement('i');
      particle.className = 'particle-burst';
      particle.style.left = `${originX}px`;
      particle.style.top = `${originY}px`;
      const angle = (Math.PI * 2 * index) / 12 + Math.random() * .3;
      const distance = 35 + Math.random() * 58;
      particle.style.setProperty('--px', `${Math.cos(angle) * distance}px`);
      particle.style.setProperty('--py', `${Math.sin(angle) * distance}px`);
      particle.style.background = index % 3 === 0 ? 'var(--red)' : 'var(--yellow)';
      doc.body.appendChild(particle);
      window.setTimeout(() => particle.remove(), 760);
    }
  };
  doc.querySelectorAll('.button, .round-button, .header-cta').forEach((element) => element.addEventListener('pointerdown', burst));

  // Click ripples in large CTA sections
  doc.querySelectorAll('[data-ripple-zone]').forEach((zone) => {
    zone.addEventListener('pointerdown', (event) => {
      if (reduceMotion) return;
      const rect = zone.getBoundingClientRect();
      const ripple = doc.createElement('span');
      ripple.className = 'cinematic-ripple';
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      ripple.setAttribute('aria-hidden', 'true');
      zone.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 900);
    });
  });

  // Hero WebGL + GLSL shader background and additive inertial motion
  const heroWebglCanvas = doc.querySelector('[data-hero-webgl]');
  const heroStage = doc.querySelector('[data-toyosa-stage]');
  const heroHeadlineMotion = doc.querySelector('.hero--video-scroll .hero__headline');
  const heroVideoMotion = doc.querySelector('.hero--video-scroll .toyosa-video');

  if (heroStage && !reduceMotion) {
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerCurrentX = 0;
    let pointerCurrentY = 0;
    let pointerVelocityX = 0;
    let pointerVelocityY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let motionInside = false;

    const updateHeroMotionPointer = (event) => {
      const rect = heroStage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = clamp(-1, ((event.clientX - rect.left) / rect.width - .5) * 2, 1);
      const ny = clamp(-1, ((event.clientY - rect.top) / rect.height - .5) * 2, 1);
      pointerVelocityX = event.clientX - lastPointerX;
      pointerVelocityY = event.clientY - lastPointerY;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      pointerTargetX = nx;
      pointerTargetY = ny;
      motionInside = true;
    };

    heroStage.addEventListener('pointermove', updateHeroMotionPointer, { passive: true });
    heroStage.addEventListener('pointerenter', (event) => {
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      updateHeroMotionPointer(event);
    }, { passive: true });
    heroStage.addEventListener('pointerleave', () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
      motionInside = false;
    });

    const renderHeroMotion = () => {
      pointerCurrentX = lerp(pointerCurrentX, pointerTargetX, .055);
      pointerCurrentY = lerp(pointerCurrentY, pointerTargetY, .055);
      const speed = Math.min(1, Math.hypot(pointerVelocityX, pointerVelocityY) / 34);
      const breathe = Math.sin(performance.now() * .00072) * .7;

      heroStage.style.setProperty('--hero-copy-x', `${(pointerCurrentX * -9 + breathe).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-copy-y', `${(pointerCurrentY * -6).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-line-top-x', `${(pointerCurrentX * -5).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-line-top-y', `${(pointerCurrentY * -3).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-line-top-r', `${(pointerCurrentX * -.22).toFixed(3)}deg`);
      heroStage.style.setProperty('--hero-line-bottom-x', `${(pointerCurrentX * 8).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-line-bottom-y', `${(pointerCurrentY * 4).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-line-bottom-r', `${(pointerCurrentX * .28).toFixed(3)}deg`);
      heroStage.style.setProperty('--hero-video-x', `${(pointerCurrentX * 13).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-video-y', `${(pointerCurrentY * 9 + breathe * .55).toFixed(2)}px`);
      heroStage.style.setProperty('--hero-video-rx', `${(pointerCurrentY * -1.25).toFixed(3)}deg`);
      heroStage.style.setProperty('--hero-video-ry', `${(pointerCurrentX * 1.7).toFixed(3)}deg`);
      heroStage.style.setProperty('--hero-video-rz', `${(pointerCurrentX * .18 + pointerVelocityX * .012 * speed).toFixed(3)}deg`);

      pointerVelocityX *= .86;
      pointerVelocityY *= .86;
      requestAnimationFrame(renderHeroMotion);
    };
    requestAnimationFrame(renderHeroMotion);
  }

  if (heroWebglCanvas && heroStage && !reduceMotion) {
    const gl = heroWebglCanvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });

    if (gl) {
      heroStage.classList.add('has-webgl');
      const vertexSource = `
        attribute vec2 a_position;
        varying vec2 v_uv;
        void main() {
          v_uv = a_position * 0.5 + 0.5;
          gl_Position = vec4(a_position, 0.0, 1.0);
        }
      `;
      const fragmentSource = `
        precision mediump float;
        varying vec2 v_uv;
        uniform vec2 u_resolution;
        uniform vec2 u_mouse;
        uniform float u_time;
        uniform float u_scroll;
        uniform float u_pointer;

        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amp = 0.52;
          mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);
          for (int i = 0; i < 5; i++) {
            value += amp * noise(p);
            p = rot * p * 2.03 + 7.17;
            amp *= 0.5;
          }
          return value;
        }

        void main() {
          vec2 uv = v_uv;
          vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
          vec2 p = (uv - 0.5) * aspect;
          vec2 mouse = (u_mouse - 0.5) * aspect;
          float t = u_time * 0.11;

          float distanceToMouse = length(p - mouse);
          float mouseField = exp(-distanceToMouse * 4.7) * u_pointer;
          float ripple = sin(distanceToMouse * 26.0 - u_time * 2.8) * exp(-distanceToMouse * 5.2) * u_pointer;

          vec2 flow = vec2(
            fbm(p * 1.65 + vec2(t, -t * 0.72)),
            fbm(p * 1.72 + vec2(-t * 0.63, t * 0.91))
          );
          vec2 warped = p + (flow - 0.5) * 0.48;
          warped += normalize(p - mouse + 0.0001) * ripple * 0.025;
          warped.y += u_scroll * 0.18;

          float cloud = fbm(warped * 2.15 + vec2(t * 0.7, -t * 0.42));
          float veins = fbm(warped * 4.4 - flow * 1.15 + vec2(-t, t * 0.45));
          float bands = sin((warped.x * 1.15 + warped.y * 0.64 + cloud * 1.8) * 7.2 - t * 5.0) * 0.5 + 0.5;
          float liquid = smoothstep(0.36, 0.82, cloud * 0.78 + veins * 0.42 + bands * 0.18);

          vec3 ink = vec3(0.02, 0.022, 0.017);
          vec3 gold = vec3(1.0, 0.74, 0.0);
          vec3 cheese = vec3(1.0, 0.94, 0.42);
          vec3 ember = vec3(0.92, 0.19, 0.08);

          vec3 color = mix(ink, gold, liquid * 0.62);
          color = mix(color, cheese, smoothstep(0.58, 0.98, veins) * 0.36);
          color = mix(color, ember, smoothstep(0.64, 0.98, cloud + ripple * 0.2) * 0.2);
          color += gold * mouseField * 0.28;
          color += cheese * max(ripple, 0.0) * 0.16;

          float centerFade = smoothstep(1.05, 0.12, length(p * vec2(.72, 1.0)));
          float edgeFade = smoothstep(1.2, 0.22, length(p));
          float alpha = (0.18 + liquid * 0.44 + mouseField * 0.18) * max(centerFade, edgeFade * .55);
          alpha *= smoothstep(0.0, .09, uv.y) * smoothstep(0.0, .08, 1.0 - uv.y);

          gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.72));
        }
      `;

      const compileShader = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.warn('Hazlo Simple WebGL shader:', gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
      const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
      if (vertexShader && fragmentShader) {
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
          const position = gl.getAttribLocation(program, 'a_position');
          gl.enableVertexAttribArray(position);
          gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

          const resolutionUniform = gl.getUniformLocation(program, 'u_resolution');
          const mouseUniform = gl.getUniformLocation(program, 'u_mouse');
          const timeUniform = gl.getUniformLocation(program, 'u_time');
          const scrollUniform = gl.getUniformLocation(program, 'u_scroll');
          const pointerUniform = gl.getUniformLocation(program, 'u_pointer');

          let glMouseX = .5;
          let glMouseY = .5;
          let glTargetX = .5;
          let glTargetY = .5;
          let glPointer = 0;
          let glTargetPointer = 0;
          let webglVisible = true;
          let lastFrame = 0;
          const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

          const resizeWebgl = () => {
            const rect = heroStage.getBoundingClientRect();
            const pixelRatio = Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.05 : 1.5);
            const width = Math.max(1, Math.floor(rect.width * pixelRatio));
            const height = Math.max(1, Math.floor(rect.height * pixelRatio));
            if (heroWebglCanvas.width !== width || heroWebglCanvas.height !== height) {
              heroWebglCanvas.width = width;
              heroWebglCanvas.height = height;
              gl.viewport(0, 0, width, height);
            }
          };

          heroStage.addEventListener('pointermove', (event) => {
            const rect = heroStage.getBoundingClientRect();
            glTargetX = clamp(0, (event.clientX - rect.left) / Math.max(rect.width, 1), 1);
            glTargetY = 1 - clamp(0, (event.clientY - rect.top) / Math.max(rect.height, 1), 1);
            glTargetPointer = 1;
          }, { passive: true });
          heroStage.addEventListener('pointerenter', () => { glTargetPointer = 1; }, { passive: true });
          heroStage.addEventListener('pointerleave', () => { glTargetPointer = 0; });

          if ('IntersectionObserver' in window) {
            const webglObserver = new IntersectionObserver((entries) => {
              webglVisible = entries.some((entry) => entry.isIntersecting);
            }, { threshold: 0 });
            webglObserver.observe(heroStage);
          }

          const startTime = performance.now();
          const renderWebgl = (now) => {
            const minFrameGap = coarsePointer ? 33 : 16;
            if (webglVisible && now - lastFrame >= minFrameGap) {
              lastFrame = now;
              resizeWebgl();
              glMouseX = lerp(glMouseX, glTargetX, .06);
              glMouseY = lerp(glMouseY, glTargetY, .06);
              glPointer = lerp(glPointer, glTargetPointer, .055);
              const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
              const scrollValue = clamp(0, -hero.getBoundingClientRect().top / scrollable, 1);

              gl.uniform2f(resolutionUniform, heroWebglCanvas.width, heroWebglCanvas.height);
              gl.uniform2f(mouseUniform, glMouseX, glMouseY);
              gl.uniform1f(timeUniform, (now - startTime) / 1000);
              gl.uniform1f(scrollUniform, scrollValue);
              gl.uniform1f(pointerUniform, glPointer);
              gl.clearColor(0, 0, 0, 0);
              gl.clear(gl.COLOR_BUFFER_BIT);
              gl.drawArrays(gl.TRIANGLES, 0, 6);
            }
            requestAnimationFrame(renderWebgl);
          };

          window.addEventListener('resize', resizeWebgl, { passive: true });
          resizeWebgl();
          requestAnimationFrame(renderWebgl);
        } else {
          console.warn('Hazlo Simple WebGL program:', gl.getProgramInfoLog(program));
        }
      }
    }
  }

  // Real-product scroll-scrub hero
  const toyosaStage = doc.querySelector('[data-toyosa-stage]');
  const toyosaVideo = doc.querySelector('[data-toyosa-video]');
  const toyosaProgress = doc.querySelector('[data-cheese-progress]');
  const toyosaLabel = doc.querySelector('[data-cheese-label]');
  let toyosaDuration = 2.2;
  let toyosaTargetTime = 0;
  let toyosaCurrentTime = 0;
  let toyosaReady = false;
  let toyosaActive = true;

  const updateToyosaProgress = () => {
    if (!hero || !toyosaStage) return;
    const scrollable = Math.max(1, hero.offsetHeight - window.innerHeight);
    const progress = clamp(0, -hero.getBoundingClientRect().top / scrollable, 1);
    toyosaTargetTime = progress * Math.max(.1, toyosaDuration - .035);
    if (toyosaReady && (progress <= .01 || progress >= .99)) {
      toyosaCurrentTime = toyosaTargetTime;
      try { toyosaVideo.currentTime = toyosaTargetTime; } catch (_) { /* no-op */ }
    }

    const eased = progress < .5
      ? 2 * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    const scale = .94 + eased * .08;
    const y = 18 - eased * 42;
    const rotate = -.7 + progress * 1.4;
    const radius = 8 - eased * 4;
    const titleOpacity = clamp(.2, 1 - progress * .66, 1);
    const titleShift = progress * Math.min(window.innerWidth * .055, 82);

    hero.style.setProperty('--toyosa-progress', progress.toFixed(4));
    hero.style.setProperty('--toyosa-scan-y', `${(-110 + progress * 760).toFixed(2)}px`);
    hero.style.setProperty('--toyosa-scale', scale.toFixed(4));
    hero.style.setProperty('--toyosa-y', `${y.toFixed(2)}px`);
    hero.style.setProperty('--toyosa-rotate', `${rotate.toFixed(2)}deg`);
    hero.style.setProperty('--toyosa-radius', `${radius.toFixed(2)}%`);
    hero.style.setProperty('--toyosa-glow', (.31 + progress * .28).toFixed(3));
    hero.style.setProperty('--title-opacity', titleOpacity.toFixed(3));
    hero.style.setProperty('--title-top-x', `${-titleShift.toFixed(2)}px`);
    hero.style.setProperty('--title-bottom-x', `${titleShift.toFixed(2)}px`);

    if (toyosaProgress) toyosaProgress.style.transform = `scaleX(${progress})`;
    if (toyosaLabel) toyosaLabel.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;

    const rect = hero.getBoundingClientRect();
    toyosaActive = rect.bottom > 0 && rect.top < window.innerHeight;
  };

  if (toyosaVideo && toyosaStage) {
    const onMetadata = () => {
      toyosaDuration = Number.isFinite(toyosaVideo.duration) ? toyosaVideo.duration : 2.2;
      toyosaReady = true;
      if (reduceMotion) {
        toyosaVideo.currentTime = Math.max(0, toyosaDuration * .86);
      } else {
        updateToyosaProgress();
      }
    };
    toyosaVideo.addEventListener('loadedmetadata', onMetadata, { once: true });
    toyosaVideo.addEventListener('canplay', () => { toyosaReady = true; }, { once: true });
    toyosaVideo.pause();
    toyosaVideo.load();

    const renderToyosa = () => {
      if (toyosaReady && toyosaActive && !reduceMotion) {
        toyosaCurrentTime = lerp(toyosaCurrentTime, toyosaTargetTime, .2);
        if (Math.abs(toyosaVideo.currentTime - toyosaCurrentTime) > .012) {
          try { toyosaVideo.currentTime = toyosaCurrentTime; } catch (_) { /* seeking can briefly fail while buffering */ }
        }
      }
      requestAnimationFrame(renderToyosa);
    };
    requestAnimationFrame(renderToyosa);

    let toyosaScrollFrame = null;
    const requestToyosaUpdate = () => {
      if (!toyosaScrollFrame) {
        toyosaScrollFrame = requestAnimationFrame(() => {
          updateToyosaProgress();
          toyosaScrollFrame = null;
        });
      }
    };
    window.addEventListener('scroll', requestToyosaUpdate, { passive: true });
    window.addEventListener('resize', requestToyosaUpdate, { passive: true });
    updateToyosaProgress();
  }

  // Category image reveal — preserves the existing row hover and adds light pointer depth
  if (finePointer && !reduceMotion) {
    doc.querySelectorAll('[data-reveal-image-item]').forEach((item) => {
      item.addEventListener('pointermove', (event) => {
        const rect = item.getBoundingClientRect();
        const nx = clamp(-1, ((event.clientX - rect.left) / rect.width - .5) * 2, 1);
        const ny = clamp(-1, ((event.clientY - rect.top) / rect.height - .5) * 2, 1);
        item.style.setProperty('--reveal-x', `${(nx * 7).toFixed(2)}px`);
        item.style.setProperty('--reveal-y', `${(ny * 5).toFixed(2)}px`);
        item.style.setProperty('--reveal-x-front', `${(nx * -8).toFixed(2)}px`);
        item.style.setProperty('--reveal-y-front', `${(ny * -6).toFixed(2)}px`);
        item.style.setProperty('--reveal-r', `${(nx * 2.1).toFixed(2)}deg`);
        item.classList.add('is-reveal-following');
      });
      item.addEventListener('pointerleave', () => {
        item.classList.remove('is-reveal-following');
        item.style.removeProperty('--reveal-x');
        item.style.removeProperty('--reveal-y');
        item.style.removeProperty('--reveal-x-front');
        item.style.removeProperty('--reveal-y-front');
        item.style.removeProperty('--reveal-r');
      });
    });
  }

  // Prevent placeholder hrefs from causing jumps, if any are added later.
  doc.querySelectorAll('a[href="#"]').forEach((link) => link.addEventListener('click', (event) => event.preventDefault()));
})();
