(() => {
  const icon = (path) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const home = icon('<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>');
  const calendar = icon('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 11h18m-12 5 2 2 4-4"/>');
  const heart = icon('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>');
  const sections = {
    '/': ['Visão geral', 'Seu dia de trabalho, em um só lugar.'],
    '/agenda': ['Agenda', 'Organize os próximos encontros e acolhimentos.'],
    '/atendimentos': ['Atendimentos', 'Acompanhe cada atendimento com mais clareza.'],
    '/agendamentos': ['Agendamentos', 'Planeje o cuidado, do primeiro contato ao atendimento.'],
    '/cidadaos': ['Cidadãos', 'Pessoas e histórias no centro do cuidado.'],
    '/relatorio': ['Relatórios', 'Informações para transformar a gestão social.'],
    '/dashboard-mensal': ['Visão mensal', 'Um olhar completo para os resultados do mês.'],
    '/dashboard-anual': ['Visão anual', 'Acompanhe a evolução do trabalho ao longo do ano.'],
    '/chat': ['Comunicação', 'Sua equipe mais próxima e conectada.'],
    '/usuarios': ['Equipe e acessos', 'Organize os colaboradores do CRAS.'],
    '/configuracoes': ['Configurações', 'Adapte o sistema à rotina da sua unidade.'],
    '/meu-perfil': ['Meu perfil', 'Seus dados e preferências de acesso.'],
    '/auditoria': ['Auditoria', 'Transparência e acompanhamento das operações.'],
  };
  function openSection(sidebar, path) {
    const link = sidebar.querySelector(`nav a[href="${path}"]`);
    if (link) link.click();
  }
  function syncTodayTable(card, sidebar) {
    const source = card.querySelector(':scope > .space-y-2');
    const records = source ? [...source.children].map(row => ({
      time: row.querySelector('.font-mono')?.textContent.trim() || '—',
      name: row.querySelector('.flex-1 p:first-child')?.textContent.trim() || '—',
      detail: row.querySelector('.flex-1 p:last-child')?.textContent.trim() || '—',
      status: row.querySelector('.badge')?.textContent.trim() || '',
    })) : [];
    let panel = card.querySelector('.cras-today-table');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'cras-today-table';
      panel.dataset.filter = 'todos';
      panel.innerHTML = '<div class="cras-table-filters" role="group" aria-label="Filtrar agenda de hoje"></div><div class="cras-table-scroll" tabindex="0" role="region" aria-label="Agenda de hoje"><table><thead><tr><th scope="col">Hora</th><th scope="col">Cidadão</th><th scope="col">Serviço / Profissional</th><th scope="col">Status</th><th scope="col">Ação</th></tr></thead><tbody></tbody></table></div><p class="cras-table-empty" role="status" hidden>Nenhum atendimento para o filtro selecionado.</p>';
      [['todos', 'Todos'], ['agendado', 'Agendados'], ['realizado', 'Concluídos'], ['faltou', 'Faltas']].forEach(([value, label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.dataset.filter = value;
        button.addEventListener('click', () => {
          panel.dataset.filter = value;
          syncTodayTable(card, sidebar);
        });
        panel.querySelector('.cras-table-filters').append(button);
      });
      card.append(panel);
    }
    if (source) source.classList.add('cras-today-source');
    const snapshot = JSON.stringify([records, panel.dataset.filter]);
    if (panel.dataset.snapshot === snapshot) return;
    panel.dataset.snapshot = snapshot;
    panel.querySelectorAll('button[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === panel.dataset.filter)));
    const visible = records.filter(record => panel.dataset.filter === 'todos' || record.status === panel.dataset.filter);
    const tbody = panel.querySelector('tbody');
    const labels = { agendado: 'Agendado', realizado: 'Concluído', cancelado: 'Cancelado', faltou: 'Faltou' };
    tbody.replaceChildren(...visible.map(record => {
      const row = document.createElement('tr');
      [record.time, record.name, record.detail].forEach(value => {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      });
      const status = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.dataset.status = record.status;
      badge.textContent = labels[record.status] || record.status;
      status.append(badge);
      const action = document.createElement('td');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cras-table-action';
      button.textContent = 'Ver fila';
      button.setAttribute('aria-label', `Abrir fila de atendimentos — ${record.name}`);
      button.addEventListener('click', () => openSection(sidebar, '/atendimentos'));
      action.append(button);
      row.append(status, action);
      return row;
    }));
    panel.querySelector('.cras-table-empty').hidden = visible.length > 0;
  }
  function enhanceWorkspace(root) {
    const main = root.querySelector('main');
    const sidebar = root.querySelector('aside');
    if (!main || !sidebar) return;
    main.classList.add('cras-workspace');
    sidebar.classList.add('cras-sidebar');
    main.classList.add('cras-reference-shell');
    sidebar.classList.add('cras-reference-nav');
    const page = main.querySelector('.page-container');
    if (!page) return;
    let bar = main.querySelector('.cras-desktop-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'cras-desktop-bar';
      bar.innerHTML = `<div class="cras-breadcrumb">Espaço de trabalho <span>/</span> <strong></strong></div><div class="cras-bar-right"><span class="cras-unit"><img class="cras-unit-icon" src="/sistema/icone-cras-familia.png" alt="" width="52" height="52"><span class="cras-unit-text"><strong>CRAS Delfinópolis</strong><small>Sistema de Atendimento</small></span></span><time></time></div>`;
      main.prepend(bar);
      bar.querySelector('time').textContent = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date());
    }
    const route = window.location.pathname;
    if (!sidebar.querySelector('.cras-menu-search')) {
      const search = document.createElement('div');
      search.className = 'cras-menu-search';
      search.innerHTML = `<label for="cras-find-menu">Encontrar no sistema</label><div>${icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>')}<input id="cras-find-menu" type="search" placeholder="Buscar no menu…" autocomplete="off"></div><p role="status" hidden>Nenhuma seção encontrada.</p>`;
      sidebar.querySelector('nav').before(search);
      search.querySelector('input').addEventListener('input', event => {
        const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const query = normalize(event.target.value.trim());
        let matches = 0;
        sidebar.querySelectorAll('nav>div').forEach(group => {
          let visible = false;
          group.querySelectorAll('a').forEach(link => {
            const match = normalize(link.textContent).includes(query);
            link.hidden = !match;
            visible ||= match;
            if (match) matches++;
          });
          group.hidden = !visible;
        });
        search.querySelector('[role=status]').hidden = matches > 0;
      });
    }
    if (bar.dataset.route !== route) {
      bar.dataset.route = route;
      const [title] = sections[route] || ['Gestão social'];
      bar.querySelector('strong').textContent = title;
    }
    page.classList.toggle('cras-dashboard', route === '/');
    page.classList.toggle('cras-agenda-page', route === '/agenda');
    if (route === '/agenda') {
      const dayPanel = page.querySelector('aside[aria-label="Atendimentos do dia"]');
      if (dayPanel) {
        dayPanel.classList.add('cras-day-panel');
        dayPanel.setAttribute('aria-modal', 'false');
        [...dayPanel.children].forEach((node, index) => {
          node.classList.add(['cras-day-header', 'cras-day-list', 'cras-day-actions'][index] || 'cras-day-extra');
        });
        dayPanel.querySelectorAll('button').forEach(button => {
          const text = button.textContent.trim();
          const tone = text === 'Fechar Dia' ? 'close-day' : text === 'Marcar Distrito' ? 'district' : text === 'Reabrir Dia' ? 'reopen' : text === 'Novo Atendimento' ? 'new-appointment' : text.includes('Encaixe') ? 'walk-in' : '';
          if (tone) button.dataset.agendaAction = tone;
          if (!button.getAttribute('aria-label') && button.title) button.setAttribute('aria-label', button.title);
        });
      }
      page.querySelectorAll('.card').forEach(card => {
        const grid = card.querySelector('.grid-cols-7');
        if (grid) {
          card.classList.add('cras-month-card');
          card.parentElement.classList.add('cras-agenda-columns');
          grid.classList.add('cras-weekdays');
          const days = grid.nextElementSibling;
          if (days) {
            days.classList.add('cras-month-grid');
            [...days.children].forEach(cell => {
              if (!cell.classList.contains('cursor-pointer')) return;
              cell.setAttribute('role', 'button');
              cell.tabIndex = 0;
              const selected = !!cell.querySelector(':scope > .absolute');
              cell.setAttribute('aria-pressed', String(selected));
              cell.setAttribute('aria-label', cell.textContent.replace(/\s+/g, ' ').trim());
              if (!cell.dataset.keyboardWired) {
                cell.dataset.keyboardWired = 'true';
                cell.addEventListener('keydown', event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    cell.click();
                  }
                });
              }
            });
          }
        } else if (card.textContent.includes('Legenda:')) {
          card.classList.add('cras-agenda-legend');
        }
      });
    }
    if (route !== '/chat') page.querySelector('.cras-chat-page-heading')?.remove();
    if (route !== '/meu-perfil') page.querySelector('.cras-profile-heading')?.remove();
    const content = [...page.children].find(node => !node.classList.contains('cras-chat-page-heading') && !node.classList.contains('cras-profile-heading'));
    page.classList.toggle('cras-attendance-page', route === '/atendimentos');
    page.classList.toggle('cras-chat-page', route === '/chat');
    page.classList.toggle('cras-profile-page', route === '/meu-perfil');
    if (route === '/meu-perfil' && content) {
      content.classList.add('cras-profile-layout');
      const cards = [...content.children].filter(node => node.classList.contains('card'));
      cards.forEach((card, index) => card.dataset.profileSection = String(index));
      if (cards.length && !page.querySelector('.cras-profile-heading')) {
        const heading = document.createElement('div');
        heading.className = 'cras-profile-heading';
        heading.innerHTML = '<h1>Meu Perfil</h1><p>Gerencie sua identificação, foto e credenciais de acesso.</p>';
        content.before(heading);
      }
    }
    if (route === '/atendimentos' && content) {
      content.querySelectorAll(':scope > section').forEach((section, index) => {
        section.classList.add('cras-attendance-section');
        section.dataset.attendanceSection = String(index);
        section.querySelectorAll('.card').forEach(card => {
          card.classList.add('cras-attendance-record');
          card.querySelectorAll('button').forEach(button => {
            if (button.title && !button.getAttribute('aria-label')) button.setAttribute('aria-label', button.title);
            if (['Atendido', 'Confirmar presenca'].includes(button.textContent.trim())) button.classList.add('cras-confirm-action');
          });
        });
      });
    }
    if (route === '/chat' && content?.querySelectorAll(':scope > .card').length === 2) {
      let chatHeading = page.querySelector('.cras-chat-page-heading');
      if (!chatHeading) {
        chatHeading = document.createElement('div');
        chatHeading.className = 'cras-chat-page-heading';
        chatHeading.innerHTML = '<h1>Comunicação Interna</h1><p>Chat geral da unidade e mensagens diretas entre a equipe.</p>';
        content.before(chatHeading);
      }
      content.classList.add('cras-chat-layout');
      const [conversations, thread] = content.querySelectorAll(':scope > .card');
      conversations.classList.add('cras-conversations');
      thread.classList.add('cras-thread');
      if (!conversations.querySelector('.cras-conversation-search')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'cras-conversation-search';
        wrapper.innerHTML = '<input type="search" aria-label="Buscar profissional ou canal" placeholder="Buscar profissional ou canal…"><p role="status" hidden>Nenhuma conversa encontrada.</p>';
        conversations.firstElementChild.after(wrapper);
        wrapper.querySelector('input').addEventListener('input', event => {
          const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
          const query = normalize(event.target.value.trim());
          let count = 0;
          conversations.querySelectorAll('button').forEach(button => {
            button.hidden = !normalize(button.textContent).includes(query);
            if (!button.hidden) count++;
          });
          wrapper.querySelector('p').hidden = count > 0;
        });
      }
      const composer = thread.querySelector('textarea')?.parentElement;
      if (composer && !thread.querySelector('.cras-quick-messages')) {
        const quick = document.createElement('div');
        quick.className = 'cras-quick-messages';
        quick.setAttribute('aria-label', 'Sugestões de mensagem');
        [
          ['Cidadão encaminhado', 'Cidadão encaminhado para a sala.'],
          ['Sala liberada', 'Sala liberada para o próximo atendimento.'],
          ['Presença confirmada', 'Recepção confirmou presença.'],
        ].forEach(([label, text]) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', () => {
            const input = composer.querySelector('textarea');
            if (!input || input.disabled) return;
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(input, text);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.focus();
          });
          quick.append(button);
        });
        composer.before(quick);
      }
    }
    const title = content?.querySelector('h1');
    if (title) {
      const heading = title.closest('.flex') || title.parentElement;
      heading.classList.add('cras-page-heading');
      if (!heading.querySelector('.cras-section-label')) {
        const label = document.createElement('span');
        label.className = 'cras-section-label';
        label.textContent = route === '/' ? 'PAINEL DE ACOMPANHAMENTO' : 'GESTÃO E ACOLHIMENTO';
        title.before(label);
      }
      if (!heading.querySelector('.cras-page-subtitle')) {
        const subtitle = document.createElement('p');
        subtitle.className = 'cras-page-subtitle';
        subtitle.textContent = (sections[route] || ['', 'Organização e cuidado em cada etapa.'])[1];
        title.after(subtitle);
      }
    }
    if (route === '/' && content?.querySelector('.card')) {
      content.classList.add('cras-dashboard-layout');
      const stats = [...content.children].find(node => node.classList.contains('grid'));
      stats?.classList.add('cras-metrics');
      if (!content.querySelector('.cras-shortcuts')) {
        const shortcuts = document.createElement('nav');
        shortcuts.className = 'cras-shortcuts';
        shortcuts.setAttribute('aria-label', 'Acesso rápido');
        const items = [
          ['/agenda', calendar, 'Abrir agenda', 'Planejar atendimentos'],
          ['/cidadaos', heart, 'Cidadãos', 'Consultar cadastros'],
          ['/relatorio', icon('<path d="M4 20h16M7 16V9m5 7V4m5 12v-5"/>'), 'Relatórios', 'Acompanhar resultados'],
        ];
        items.forEach(([href, artwork, label, detail]) => {
          const link = document.createElement('a');
          link.href = href;
          link.innerHTML = `<span class="cras-shortcut-icon">${artwork}</span><span><strong>${label}</strong><small>${detail}</small></span><span aria-hidden="true">↗</span>`;
          link.addEventListener('click', event => {
            const original = sidebar.querySelector(`nav a[href="${href}"]`);
            if (original && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
              event.preventDefault();
              original.click();
            }
          });
          shortcuts.append(link);
        });
        const heading = content.querySelector('.cras-page-heading');
        if (heading) heading.after(shortcuts);
        else content.prepend(shortcuts);
      }
      [...content.children].filter(node => node.classList.contains('card')).forEach(card => {
        const text = card.querySelector('h2,h3')?.textContent || '';
        if (text.includes('Agenda de Hoje')) {
          card.classList.add('cras-today-card');
          syncTodayTable(card, sidebar);
        }
        if (text.includes('por Tipo')) card.classList.add('cras-types-card');
        if (text.includes('Alertas')) card.classList.add('cras-alerts-card');
        if (text.includes('Presença')) card.classList.add('cras-presence-card');
      });
      const heading = content.querySelector('.cras-page-heading');
      if (heading && !heading.querySelector('.cras-welcome-art')) {
        const art = document.createElement('div');
        art.className = 'cras-welcome-art';
        art.setAttribute('aria-hidden', 'true');
        const image = document.createElement('img');
        image.src = '/sistema/icone-cras-familia.png';
        image.alt = '';
        image.width = 108;
        image.height = 108;
        art.append(image);
        heading.append(art);
      }
      if (heading && !heading.querySelector('.cras-dashboard-agenda-action')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'cras-dashboard-agenda-action';
        button.textContent = 'Abrir agenda';
        button.addEventListener('click', () => openSection(sidebar, '/agenda'));
        heading.append(button);
      }
    }
    root.querySelectorAll('img:not([data-fallback-wired])').forEach(img => {
      img.dataset.fallbackWired = 'true';
      img.addEventListener('error', () => {
        const fallback = document.createElement('span');
        fallback.className = 'cras-image-fallback';
        fallback.textContent = img.alt || 'CRAS';
        img.replaceWith(fallback);
      }, { once: true });
      if (img.complete && !img.naturalWidth) img.dispatchEvent(new Event('error'));
    });
  }
  function enhance() {
    const root = document.getElementById('root');
    if (!root) return;
    enhanceWorkspace(root);
    const password = root.querySelector('form input[type="password"]');
    const form = password?.closest('form');
    const login = form?.parentElement?.parentElement;
    if (!login || login.dataset.redesigned) return;
    login.dataset.redesigned = 'true';
    login.classList.add('cras-login');
    const panel = form.parentElement;
    panel.classList.add('cras-access');
    const logo = panel.querySelector('img');
    if (logo) {
      logo.parentElement.classList.add('cras-original-logo');
      logo.addEventListener('error', () => { logo.hidden = true; });
    }
    const brand = document.createElement('div');
    brand.className = 'cras-brand';
    brand.innerHTML = '<span class="cras-brand-symbol"><img src="/sistema/icone-cras-familia.png" alt="Ícone CRAS Delfinópolis" width="56" height="56"></span><div><strong>CRAS<span> Delfinópolis</span></strong><small>CENTRO DE REFERÊNCIA DE ASSISTÊNCIA SOCIAL</small></div>';
    brand.querySelector('img').addEventListener('error', () => {
      brand.querySelector('.cras-brand-symbol').textContent = 'CRAS';
    }, { once: true });
    login.prepend(brand);
    const story = document.createElement('section');
    story.className = 'cras-story';
    story.setAttribute('aria-label', 'Acolhimento e assistência social');
    story.innerHTML = `<div class="cras-eyebrow"><span></span> CONECTANDO CUIDADO E GESTÃO</div><h1>Mais perto de quem<br>mais <em>precisa.</em></h1><p>Uma gestão mais simples.<br>Um atendimento mais humano.</p><div class="cras-art" aria-hidden="true"><svg viewBox="0 0 560 300" fill="none"><circle cx="280" cy="176" r="136" stroke="#b7c9ae" stroke-dasharray="3 7"/><circle cx="280" cy="176" r="105" fill="#e3e9da"/><path d="M175 220V127a105 105 0 0 1 210 0v93" fill="#bed0b2"/><path d="M216 232V130a64 64 0 0 1 128 0v102" fill="#f6f6ed"/><path d="M250 233v-96a30 30 0 0 1 60 0v96" fill="#64846c"/><path d="M111 234h338" stroke="#8da08b" stroke-width="2"/><path d="M134 234v-69m0 33c-28 0-32-28-32-28 29-3 32 28 32 28Zm0-14c24-1 29-26 29-26-27-3-29 26-29 26Z" fill="#72906d"/><path d="M416 234v-50m0 19c-23 0-27-23-27-23 24-3 27 23 27 23Zm0-10c22-1 24-23 24-23-23-1-24 23-24 23Z" fill="#72906d"/><circle cx="359" cy="58" r="21" fill="#e9c77e"/><path d="m263 187 13 12 24-26" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="129" y="105" width="61" height="61" rx="16" fill="#fff" stroke="#dce4d7"/><path d="m147 134 12-9 12 9v15h-9v-10h-6v10h-9Z" stroke="#467058" stroke-width="2"/><rect x="366" y="157" width="61" height="61" rx="16" fill="#fff" stroke="#dce4d7"/><path d="M384 179c5-7 12-1 12 1 0-2 7-8 12-1 6 8-12 17-12 17s-18-9-12-17Z" stroke="#467058" stroke-width="2"/></svg><span class="cras-art-tag">${heart} Acolher transforma.</span></div><div class="cras-story-bottom"><span class="cras-small-icon">${calendar}</span><div><strong>Organização que faz a diferença</strong><p>Mais tempo para cuidar das pessoas.</p></div></div>`;
    const artwork = story.querySelector('.cras-art');
    artwork.removeAttribute('aria-hidden');
    artwork.classList.add('cras-logo-art');
    const crasLogo = document.createElement('img');
    crasLogo.src = '/sistema/logo-cras-inclusivo.png';
    crasLogo.alt = 'CRAS — Centro de Referência de Assistência Social de Delfinópolis';
    crasLogo.width = 1536;
    crasLogo.height = 1024;
    crasLogo.decoding = 'async';
    crasLogo.addEventListener('error', () => {
      const fallback = document.createElement('p');
      fallback.className = 'cras-logo-fallback';
      fallback.textContent = 'CRAS Delfinópolis — Centro de Referência de Assistência Social';
      artwork.replaceChildren(fallback);
    }, { once: true });
    artwork.replaceChildren(crasLogo);
    const logoCaption = document.createElement('p');
    logoCaption.className = 'cras-logo-caption';
    logoCaption.textContent = 'Acolhimento · Cidadania · Inclusão';
    artwork.append(logoCaption);
    story.prepend(artwork);
    story.querySelector('.cras-eyebrow').innerHTML = '<span></span> CUIDADO QUE NOS CONECTA';
    story.querySelector('h1').innerHTML = 'Mais perto de quem<br>mais <em>precisa.</em>';
    story.querySelector('h1 + p').textContent = 'Uma gestão mais simples. Um atendimento mais humano.';
    login.insertBefore(story, panel);
    const heading = form.querySelector('h2');
    if (heading) {
      heading.textContent = 'Bem-vindo de volta';
      const sub = document.createElement('p');
      sub.className = 'cras-form-description';
      sub.textContent = 'Acesse sua conta para começar o dia.';
      heading.after(sub);
    }
    const intro = document.createElement('div');
    intro.className = 'cras-access-label';
    intro.innerHTML = `${home}<span>PORTAL DO COLABORADOR</span>`;
    form.prepend(intro);
    const submit = form.querySelector('button[type="submit"]');
    if (submit) {
      submit.classList.add('cras-submit');
      const arrow = document.createElement('span');
      arrow.textContent = '→';
      arrow.setAttribute('aria-hidden', 'true');
      submit.append(arrow);
    }
    const security = document.createElement('div');
    security.className = 'cras-security';
    security.innerHTML = `${icon('<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>')}<span>Ambiente seguro e acesso restrito</span>`;
    form.after(security);
    const footer = document.createElement('footer');
    footer.className = 'cras-login-footer';
    footer.innerHTML = '<span>Prefeitura Municipal de Delfinópolis <span class="cras-footer-dot">•</span> Minas Gerais</span><span>Gestão social com propósito.</span>';
    login.append(footer);
  }
  new MutationObserver(enhance).observe(document.documentElement, { childList: true, subtree: true });
  enhance();
})();
