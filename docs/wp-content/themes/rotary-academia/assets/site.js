(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  const drops = Array.from(document.querySelectorAll('.navdrop > button'));
  const setExpanded = (button, node, className, open) => {
    node.classList.toggle(className, open);
    button.setAttribute('aria-expanded', String(open));
  };
  const setMenu = open => {
    if (!menu || !nav) return;
    setExpanded(menu, nav, 'mobile-open', open);
    menu.setAttribute('aria-label', open ? 'Затвори мени' : 'Отвори мени');
  };
  if (menu && nav) {
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('mobile-open')));
  }
  drops.forEach(button => {
    button.addEventListener('click', () => {
      const open = !button.parentElement.classList.contains('open');
      drops.forEach(other => setExpanded(other, other.parentElement, 'open', other === button && open));
    });
  });
  document.addEventListener('click', event => {
    drops.forEach(button => {
      if (!button.parentElement.contains(event.target)) {
        setExpanded(button, button.parentElement, 'open', false);
      }
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      drops.forEach(button => setExpanded(button, button.parentElement, 'open', false));
      setMenu(false);
    }
  });

  const showDialog = modal => {
    if (!modal) return;
    modal.showModal();
    document.body.classList.add('locked');
  };
  document.querySelectorAll('dialog').forEach(modal => {
    modal.addEventListener('close', () => document.body.classList.remove('locked'));
    const closeBtn = modal.querySelector('.dialog-close');
    if (closeBtn) closeBtn.addEventListener('click', () => modal.close());
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const box = modal.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
    });
  });

  const dialog = document.querySelector('#search-dialog');
  if (dialog) {
    document.querySelectorAll('.search-open').forEach(button => {
      button.addEventListener('click', () => {
        showDialog(dialog);
        dialog.querySelector('input').focus();
      });
    });
  }

  const memberFilter = document.querySelector('#member-filter');
  if (memberFilter) {
    const members = Array.from(document.querySelectorAll('.member-card[data-member]'));
    const emptyState = document.querySelector('#no-members');
    memberFilter.addEventListener('input', () => {
      const q = memberFilter.value.trim().toLocaleLowerCase('mk');
      let visible = 0;
      members.forEach(card => {
        const text = (card.dataset.member + ' ' + card.textContent).toLocaleLowerCase('mk');
        const show = !q || text.includes(q);
        card.hidden = !show;
        if (show) visible++;
      });
      if (emptyState) emptyState.hidden = visible !== 0;
    });
  }

  const lightbox = document.querySelector('#lightbox');
  const galleryLinks = Array.from(document.querySelectorAll('a[data-gallery]'));
  if (lightbox && galleryLinks.length) {
    const stage = document.querySelector('#lightbox-stage');
    const captionEl = document.querySelector('#lightbox-caption');
    const countEl = document.querySelector('#lightbox-count');
    const prevBtn = document.querySelector('#lightbox-prev');
    const nextBtn = document.querySelector('#lightbox-next');
    let activeGroup = [];
    let index = 0;

    const renderPhoto = () => {
      const item = activeGroup[index];
      if (!item || !stage) return;
      let img = stage.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.id = 'lightbox-image';
        stage.appendChild(img);
      }
      img.src = item.href;
      img.alt = item.dataset.caption || item.getAttribute('aria-label') || `Фотографија ${index + 1}`;
      if (captionEl) captionEl.textContent = item.dataset.caption || 'Фото галерија';
      if (countEl) countEl.textContent = `${index + 1} / ${activeGroup.length}`;
      if (prevBtn) prevBtn.disabled = activeGroup.length < 2;
      if (nextBtn) nextBtn.disabled = activeGroup.length < 2;
    };

    lightbox.addEventListener('close', () => {
      if (stage) stage.innerHTML = '';
    });

    const stepPhoto = delta => {
      if (!activeGroup.length) return;
      index = (index + delta + activeGroup.length) % activeGroup.length;
      renderPhoto();
    };

    galleryLinks.forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
        activeGroup = galleryLinks.filter(item => item.dataset.gallery === link.dataset.gallery);
        index = Math.max(0, activeGroup.indexOf(link));
        renderPhoto();
        showDialog(lightbox);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => stepPhoto(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepPhoto(1));
    lightbox.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') stepPhoto(1);
      if (event.key === 'ArrowLeft') stepPhoto(-1);
    });
  }

  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      const topic = data.get('topic') || form.dataset.subject || 'Контакт';
      const fullName = [data.get('first'), data.get('last')].filter(Boolean).join(' ');
      const message = [`Име и презиме: ${fullName}`, `Е-пошта: ${data.get('email')}`, `Тема: ${topic}`, '', data.get('message')].join('\n');
      location.href = form.action + '?subject=' + encodeURIComponent(topic + ' — Ротари Клуб Скопје Академија') + '&body=' + encodeURIComponent(message);
      form.querySelector('.form-status').textContent = 'Пораката е подготвена за испраќање во вашата апликација за е-пошта.';
    });
  }
  document.querySelectorAll('.copy-email-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const addr = btn.dataset.email;
      const status = btn.parentElement.querySelector('.copy-email-status');
      try {
        await navigator.clipboard.writeText(addr);
        if (status) status.textContent = 'Копирано ✓';
      } catch {
        if (status) status.textContent = addr;
      }
    });
  });
  const share = document.querySelector('.share-button');
  if (share) {
    share.addEventListener('click', async () => {
      try {
        if (navigator.share) await navigator.share({ title: document.title, url: location.href });
        else {
          await navigator.clipboard.writeText(location.href);
          share.textContent = 'Врската е копирана ✓';
        }
      } catch (error) {
        if (error.name !== 'AbortError') share.textContent = 'Копирајте ја врската од адресната лента';
      }
    });
  }
})();
