(() => {
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  const groups = [...document.querySelectorAll('details.mmcm-page-group, details.mmcm-subgroup')];
  const closeTimers = new WeakMap();

  document.querySelectorAll('.lead-nav-menu').forEach(menu => {
    const toggle = menu.querySelector('.lead-nav-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('pointerdown', event => {
      document.querySelectorAll('details.mobile-menu[open]').forEach(menu => {
        if (!menu.contains(event.target)) menu.open = false;
      });

      const primaryNav = event.target instanceof Element
        ? event.target.closest('nav[aria-label="Primary"]')
        : null;
      if (!primaryNav) {
        groups.forEach(group => {
          if (canHover.matches) closeGroup(group);
        });
      }
    });

    document.addEventListener('pointerdown', event => {
      if (menu.contains(event.target)) return;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  const closeGroup = group => {
    group.open = false;
    group.querySelectorAll('details[open]').forEach(child => {
      child.open = false;
    });
  };

  const openGroup = group => {
    group.open = true;
    if (group.classList.contains('mmcm-build-group')) {
      group.querySelectorAll(':scope > .mmcm-page-menu > details.mmcm-subgroup').forEach(child => {
        child.open = true;
      });
    }
  };

  groups.forEach(group => {
    group.addEventListener('pointerenter', event => {
      if (!canHover.matches || event.pointerType === 'touch') return;
      window.clearTimeout(closeTimers.get(group));
      closeTimers.delete(group);
      group.classList.remove('mmcm-dismissed');

      if (group.classList.contains('mmcm-page-group')) {
        group.parentElement.querySelectorAll(':scope > details.mmcm-page-group[open]').forEach(peer => {
          if (peer !== group) closeGroup(peer);
        });
      } else if (!group.closest('.mmcm-build-group')) {
        group.parentElement.querySelectorAll(':scope > details.mmcm-subgroup[open]').forEach(peer => {
          if (peer !== group) closeGroup(peer);
        });
      }
      openGroup(group);
    });

    group.addEventListener('pointerleave', event => {
      if (canHover.matches && event.pointerType !== 'touch') {
        const timer = window.setTimeout(() => {
          if (group.contains(document.activeElement)) return;
          if (group.matches(':hover')) return;
          group.classList.remove('mmcm-dismissed');
          closeGroup(group);
        }, 120);
        closeTimers.set(group, timer);
      }
    });

    group.addEventListener('focusin', () => {
      if (canHover.matches && !group.closest('.mmcm-dismissed')) openGroup(group);
    });

    group.addEventListener('focusout', () => {
      if (!canHover.matches) return;
      requestAnimationFrame(() => {
        if (!group.contains(document.activeElement)) {
          group.classList.remove('mmcm-dismissed');
          closeGroup(group);
        }
      });
    });

    group.querySelector(':scope > summary')?.addEventListener('click', event => {
      group.classList.remove('mmcm-dismissed');
      if (!canHover.matches) return;
      if (group.matches(':hover')) {
        event.preventDefault();
        openGroup(group);
      }
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('details.mobile-menu[open]').forEach(menu => {
      menu.open = false;
      menu.querySelector(':scope > summary')?.focus();
    });
    const openMenu = document.querySelector('.lead-nav-menu.is-open');
    if (openMenu) {
      openMenu.classList.remove('is-open');
      const toggle = openMenu.querySelector('.lead-nav-toggle');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
      event.preventDefault();
      return;
    }
    const activeElement = document.activeElement instanceof Element ? document.activeElement : null;
    const activeGroup = activeElement?.closest('details.mmcm-page-group')
      || activeElement?.closest('details.mmcm-subgroup')?.closest('details.mmcm-page-group');
    if (!activeGroup) return;
    groups.forEach(closeGroup);
    activeGroup.classList.add('mmcm-dismissed');
    activeGroup.querySelector(':scope > summary')?.focus();
    event.preventDefault();
  });
})();
