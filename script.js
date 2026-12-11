/* ============================================
   PH SANEAMENTO E CONSTRUÇÕES - SCRIPT.JS
   Interatividade, animações e funcionalidades
   ============================================ */

(function () {
    'use strict';

    /* ===== UTILITÁRIOS ===== */
    const $ = (selector, context = document) => context.querySelector(selector);
    const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

    /* ===== 1. HEADER DINÂMICO (scroll) ===== */
    const header = $('#header');
    const backToTop = $('#backToTop');

    function handleScroll() {
        const y = window.scrollY;

        // Header compacta ao rolar
        if (header) {
            header.classList.toggle('scrolled', y > 50);
        }

        // Botão voltar ao topo
        if (backToTop) {
            backToTop.classList.toggle('visible', y > 400);
        }

        // Atualiza link ativo do menu
        updateActiveNavLink();
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    /* ===== 2. MENU MOBILE ===== */
    const menuToggle = $('#menuToggle');
    const nav = $('#nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            nav.classList.toggle('active');
            document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
        });

        // Fecha menu ao clicar em um link
        $$('.nav-link', nav).forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                nav.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        // Fecha menu ao clicar fora
        document.addEventListener('click', (e) => {
            if (nav.classList.contains('active') &&
                !nav.contains(e.target) &&
                !menuToggle.contains(e.target)) {
                menuToggle.classList.remove('active');
                nav.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    /* ===== 3. SMOOTH SCROLL para âncoras ===== */
    $$('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId.length < 2) return;

            const target = $(targetId);
            if (!target) return;

            e.preventDefault();
            const headerOffset = 80;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerOffset;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        });
    });

    /* ===== 4. LINK ATIVO NO MENU (scroll spy) ===== */
    const sections = $$('section[id]');
    const navLinks = $$('.nav-link');

    function updateActiveNavLink() {
        const scrollPos = window.scrollY + 120;

        let current = '';
        sections.forEach(section => {
            if (section.offsetTop <= scrollPos && section.offsetTop + section.offsetHeight > scrollPos) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            const href = link.getAttribute('href');
            if (href === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    /* ===== 5. FAQ ACCORDION ===== */
    const faqItems = $$('.faq-item');

    faqItems.forEach(item => {
        const question = $('.faq-question', item);
        if (!question) return;

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Fecha todos
            faqItems.forEach(i => i.classList.remove('active'));

            // Abre o clicado (se não estava aberto)
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    /* ===== 6. REVEAL ON SCROLL (Intersection Observer) ===== */
    const revealElements = [
        ...$$('.section-header'),
        ...$$('.sobre-text'),
        ...$$('.sobre-info-card'),
        ...$$('.servico-card'),
        ...$$('.diferencial-item'),
        ...$$('.atuacao-card'),
        ...$$('.atuacao-info'),
        ...$$('.depoimento-card'),
        ...$$('.faq-item'),
        ...$$('.contato-info'),
        ...$$('.contato-form-wrapper'),
        ...$$('.cta-content')
    ];

    revealElements.forEach(el => el.classList.add('reveal'));

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Delay escalonado entre os irmãos
                    const siblings = [...entry.target.parentElement.children].filter(
                        s => s.classList.contains('reveal')
                    );
                    const index = siblings.indexOf(entry.target);
                    const delay = Math.min(index * 100, 400);

                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, delay);

                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -60px 0px'
        });

        revealElements.forEach(el => observer.observe(el));
    } else {
        // Fallback antigo
        revealElements.forEach(el => el.classList.add('visible'));
    }

    /* ===== 7. CONTADOR ANIMADO (Hero stats) ===== */
    function animateCounter(element, target, duration = 1600) {
        const start = 0;
        const startTime = performance.now();

        function update(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutCubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.floor(start + (target - start) * eased);
            element.textContent = value;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = target;
            }
        }

        requestAnimationFrame(update);
    }

    // Só anima "+8" do hero (se quiser estender, aplique a outros stats)
    const heroStats = $$('.stat-item strong');
    if (heroStats.length && 'IntersectionObserver' in window) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const text = entry.target.textContent.trim();
                    const match = text.match(/\+?(\d+)/);
                    if (match) {
                        const target = parseInt(match[1], 10);
                        const prefix = text.startsWith('+') ? '+' : '';
                        entry.target.textContent = prefix + '0';
                        animateCounter(entry.target, target, 1600);
                        // Restaura o prefixo após animação
                        setTimeout(() => {
                            entry.target.textContent = prefix + target;
                        }, 1650);
                    }
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        heroStats.forEach(stat => statsObserver.observe(stat));
    }

    /* ===== 8. FORMULÁRIO → WHATSAPP ===== */
    const contatoForm = $('#contatoForm');

    if (contatoForm) {
        const telefoneInput = $('#telefone');

        // Máscara simples de telefone (00) 00000-0000
        if (telefoneInput) {
            telefoneInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '').slice(0, 11);
                if (value.length > 6) {
                    value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
                } else if (value.length > 2) {
                    value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
                } else if (value.length > 0) {
                    value = `(${value}`;
                }
                e.target.value = value;
            });
        }

        contatoForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nome = $('#nome')?.value.trim() || '';
            const email = $('#email')?.value.trim() || '';
            const telefone = $('#telefone')?.value.trim() || '';
            const servico = $('#servico')?.value || 'Não especificado';
            const mensagem = $('#mensagem')?.value.trim() || '';

            if (!nome || !email || !telefone || !mensagem) {
                alert('Por favor, preencha todos os campos obrigatórios.');
                return;
            }

            // Validação de e-mail
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Por favor, insira um e-mail válido.');
                return;
            }

            // Monta mensagem para WhatsApp
            const whatsappNumber = '5571981080623';
            const texto = encodeURIComponent(
                `*Nova solicitação de orçamento - Site PH Saneamento*\n\n` +
                `*Nome:* ${nome}\n` +
                `*E-mail:* ${email}\n` +
                `*Telefone:* ${telefone}\n` +
                `*Serviço de interesse:* ${servico}\n\n` +
                `*Mensagem:*\n${mensagem}`
            );

            const url = `https://wa.me/${whatsappNumber}?text=${texto}`;

            // Feedback visual
            const btn = contatoForm.querySelector('button[type="submit"]');
            if (btn) {
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i> Redirecionando...';
                btn.disabled = true;

                setTimeout(() => {
                    window.open(url, '_blank');
                    btn.innerHTML = originalHTML;
                    btn.disabled = false;
                    contatoForm.reset();
                }, 700);
            } else {
                window.open(url, '_blank');
                contatoForm.reset();
            }
        });
    }

    /* ===== 9. BACK TO TOP ===== */
    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /* ===== 10. ANO ATUAL NO FOOTER ===== */
    const yearEl = $('#currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    /* ===== 11. LAZY LATER (efeito parallax leve no hero) ===== */
    const heroVisual = $('.hero-visual');
    if (heroVisual && window.matchMedia('(min-width: 1025px)').matches) {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const y = window.scrollY;
                    if (y < window.innerHeight) {
                        heroVisual.style.transform = `translateY(${y * 0.15}px)`;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    /* ===== 12. PROTEÇÃO CONTRA CLIQUE EM LINKS VAZIOS ===== */
    $$('a[href="#"]').forEach(link => {
        link.addEventListener('click', (e) => e.preventDefault());
    });

    /* ===== 13. INICIALIZAÇÃO ===== */
    // Roda scroll uma vez ao carregar (para estado inicial correto)
    window.addEventListener('load', handleScroll);
    handleScroll();

    console.log(
        '%c🌊 PH Saneamento e Construções',
        'background: linear-gradient(135deg, #0a2e5c, #00b894); color: #fff; padding: 8px 16px; border-radius: 8px; font-weight: bold; font-size: 14px;'
    );
    console.log('%cSite carregado com sucesso! 💧', 'color: #00b894; font-weight: bold;');

})();
