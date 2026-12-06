document.addEventListener('DOMContentLoaded', () => {
    // Set dynamic current year in footer
    const footerYearEl = document.getElementById('footer-year');
    if (footerYearEl) {
        footerYearEl.textContent = new Date().getFullYear();
    }


    // =========================================
    // 0. LENIS SMOOTH SCROLL (GSAP POWERED)
    // =========================================
    let lenis = null;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 0.9,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            gestureOrientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.5,
        });

        window.lenis = lenis;

        if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });
            gsap.ticker.lagSmoothing(0);
        } else {
            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);
        }
    }

    
    // =========================================
    // 0. PRELOADER & TOAST UTILITY
    // =========================================
    // Generate floating particles
    const particlesContainer = document.getElementById('preloader-particles');
    if (particlesContainer) {
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'preloader-particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.bottom = Math.random() * 30 + '%';
            p.style.animationDuration = (2 + Math.random() * 3) + 's';
            p.style.animationDelay = Math.random() * 4 + 's';
            p.style.width = p.style.height = (1 + Math.random() * 3) + 'px';
            particlesContainer.appendChild(p);
        }
    }

    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.classList.add('preloader-hidden');
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 700);
        }
    });

    function showToast(message) {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toast-msg');
        if (toast && toastMsg) {
            toastMsg.textContent = message;
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }
    }

    // =========================================
    // 0.5. ADVANCED FEATURES (THEME, CONFETTI, TERMINAL)
    // =========================================
    // Theme Toggle (Bright Arctic Mint <-> Deep Teal Dark Mode)
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        if (localStorage.getItem('theme') === 'dark-mint') {
            document.body.classList.add('dark-mint');
            themeToggle.innerHTML = '<i class="fas fa-sun text-sm"></i>';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon text-sm"></i>';
        }
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mint');
            if (document.body.classList.contains('dark-mint')) {
                localStorage.setItem('theme', 'dark-mint');
                themeToggle.innerHTML = '<i class="fas fa-sun text-sm"></i>';
            } else {
                localStorage.setItem('theme', 'mint');
                themeToggle.innerHTML = '<i class="fas fa-moon text-sm"></i>';
            }
        });
    }

    // Interactive Terminal
    const terminalInput = document.getElementById('terminal-input');
    const terminalOutput = document.getElementById('terminal-output');
    
    if (terminalInput && terminalOutput) {
        const commands = {
            'help': 'Available commands: <br>- <span class="text-accent">whoami</span>: View my profile summary<br>- <span class="text-accent">skills</span>: List my core technical skills<br>- <span class="text-accent">contact</span>: Get my contact info<br>- <span class="text-accent">clear</span>: Clear terminal screen',
            'whoami': 'I am Indra Nurul Kusuma, an Energy Data Analyst at PT Pratama Abadi Industri (IR) & Fullstack Developer.',
            'skills': 'Frontend: React, Next.js, Tailwind, GSAP, HTML/CSS. <br>Backend: Laravel, Golang, MySQL, Firebase, Docker.<br>Data: Excel, ENPI & SEU Modeling, Data Visualization.',
            'contact': 'Email: indra1nkuss@gmail.com<br>LinkedIn: /in/indra-nurul-kusuma-0143773ba<br>GitHub: github.com/indra1nkuss',
            'clear': ''
        };

        const runTerminalCommand = (rawVal) => {
            const val = rawVal.trim().toLowerCase();
            if (!val) return;
            const cmdDiv = document.createElement('div');
            cmdDiv.innerHTML = `<span class="text-orange-400">$&gt;</span> <span class="text-white">${val}</span>`;
            terminalOutput.appendChild(cmdDiv);

            const resDiv = document.createElement('div');
            resDiv.className = 'text-slate-300 mb-4 mt-1';

            if (val === 'clear') {
                terminalOutput.innerHTML = '<div class="text-orange-400 mb-2">Welcome to 1nkuss Interactive CLI v1.0.0</div><div class="text-slate-300 mb-4">Type <span class="text-accent font-bold">\'help\'</span> to see available commands.</div>';
            } else if (commands[val]) {
                resDiv.innerHTML = commands[val];
                terminalOutput.appendChild(resDiv);
            } else {
                resDiv.innerHTML = `Command not found: ${val}. Type 'help' to see available commands.`;
                terminalOutput.appendChild(resDiv);
            }
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
        };

        terminalInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                runTerminalCommand(this.value);
                this.value = '';
            }
        });

        document.querySelectorAll('.terminal-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                runTerminalCommand(chip.getAttribute('data-cmd') || '');
            });
        });
    }
    // =========================================
    // 1. DYNAMIC CMS & CONFIG APPLIER
    // =========================================
    let typedInstance = null;

    function initTypewriter(words, speed) {
        const typewriterElement = document.getElementById('typewriter');
        if (!typewriterElement || typeof Typed === 'undefined') return;
        if (typedInstance) {
            try { typedInstance.destroy(); } catch(e) {}
        }
        typedInstance = new Typed(typewriterElement, {
            strings: words || ['Developer', 'Data Analyst', 'Problem Solver', 'Tech Enthusiast'],
            typeSpeed: speed || 80,
            backSpeed: 50,
            backDelay: 2000,
            loop: true,
            showCursor: false
        });
    }

    window.applySiteConfig = function(cfg) {
        if (!cfg) return;

        // 1. Theme & Colors
        if (cfg.theme && cfg.theme.primaryColor && !['#6366f1','#8b5cf6','#f97316'].includes(cfg.theme.primaryColor.toLowerCase())) {
            const p = cfg.theme.primaryColor || '#FF8552';
            const a = cfg.theme.accentColor || '#8CBDB1';
            let styleEl = document.getElementById('dynamic-theme-css');
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = 'dynamic-theme-css';
                document.head.appendChild(styleEl);
            }
            styleEl.innerHTML = `
                :root {
                    --primary: ${p} !important;
                    --primary-light: ${p}dd !important;
                    --primary-dark: ${p}aa !important;
                    --primary-glow: ${p}40 !important;
                    --accent: ${a} !important;
                    --accent-glow: ${a}40 !important;
                }
                .text-primary { color: ${p} !important; }
                .bg-primary { background-color: ${p} !important; }
                .border-primary { border-color: ${p} !important; }
                .text-accent { color: ${a} !important; }
                .bg-accent { background-color: ${a} !important; }
                .border-accent { border-color: ${a} !important; }
            `;
        }

        // 2. Hero Content
        if (cfg.hero) {
            const roleEl = document.getElementById('hero-role-badge');
            if (roleEl && cfg.hero.role) roleEl.textContent = cfg.hero.role;

            const t1 = document.getElementById('hero-title-line1');
            if (t1 && cfg.hero.title1) t1.textContent = cfg.hero.title1;

            const tg = document.getElementById('hero-title-gradient');
            if (tg && cfg.hero.titleHighlight) tg.textContent = cfg.hero.titleHighlight;

            const sub = document.getElementById('hero-subtitle');
            if (sub && cfg.hero.subtitle) sub.textContent = cfg.hero.subtitle;

            const fBio = document.getElementById('footer-bio');
            if (fBio && cfg.hero.subtitle) fBio.textContent = cfg.hero.subtitle;

            // Typewriter
            if (cfg.hero.typewriterWords && cfg.hero.typewriterWords.length > 0) {
                initTypewriter(cfg.hero.typewriterWords, cfg.hero.typewriterSpeed);
            }
        }

        // 3. About Section
        if (cfg.about) {
            const vBadge = document.getElementById('vision-badge');
            if (vBadge && cfg.about.vision) vBadge.textContent = cfg.about.vision;

            const bio1 = document.getElementById('about-bio-1');
            if (bio1 && cfg.about.bio1) bio1.textContent = cfg.about.bio1;

            const bio2 = document.getElementById('about-bio-2');
            if (bio2 && cfg.about.bio2) bio2.textContent = cfg.about.bio2;

            const cExp = document.getElementById('stat-exp-counter');
            if (cExp && cfg.about.expYears !== undefined) {
                cExp.setAttribute('data-target', cfg.about.expYears);
                cExp.textContent = cfg.about.expYears;
            }
            const fExp = document.getElementById('footer-stat-exp');
            if (fExp && cfg.about.expYears !== undefined) {
                fExp.textContent = cfg.about.expYears + '+';
            }

            const cProj = document.getElementById('stat-proj-counter');
            if (cProj && cfg.about.projectsCount !== undefined) {
                cProj.setAttribute('data-target', cfg.about.projectsCount);
                cProj.textContent = cfg.about.projectsCount;
            }
            const fProj = document.getElementById('footer-stat-proj');
            if (fProj && cfg.about.projectsCount !== undefined) {
                fProj.textContent = cfg.about.projectsCount + '+';
            }
        }

        // 4. Contact & Socials
        if (cfg.contact) {
            const emailLink = document.getElementById('footer-email-link');
            if (emailLink && cfg.contact.email) {
                emailLink.href = 'mailto:' + cfg.contact.email;
                emailLink.textContent = cfg.contact.email;
            }
            const locText = document.getElementById('footer-location-text');
            if (locText && cfg.contact.location) locText.textContent = cfg.contact.location;

            const gh = cfg.contact.github;
            const li = cfg.contact.linkedin;
            const ig = cfg.contact.instagram;
            const em = cfg.contact.email ? 'mailto:' + cfg.contact.email : null;

            if (gh) {
                const el1 = document.getElementById('hero-github');
                const el2 = document.getElementById('footer-github');
                if (el1) el1.href = gh;
                if (el2) el2.href = gh;
            }
            if (li) {
                const el1 = document.getElementById('hero-linkedin');
                const el2 = document.getElementById('footer-linkedin');
                if (el1) el1.href = li;
                if (el2) el2.href = li;
            }
            if (ig) {
                const el1 = document.getElementById('hero-instagram');
                const el2 = document.getElementById('footer-instagram');
                if (el1) el1.href = ig;
                if (el2) el2.href = ig;
            }
            if (em) {
                const el1 = document.getElementById('hero-email');
                const el2 = document.getElementById('footer-email');
                if (el1) el1.href = em;
                if (el2) el2.href = em;
            }
        }

        // 5. Media (Images & Documents)
        if (cfg.media) {
            const profImg = document.getElementById('profile-img');
            if (profImg && cfg.media.profileImg) {
                profImg.src = cfg.media.profileImg;
            }
            const bgEl = document.getElementById('image-bg');
            if (bgEl && cfg.media.bgImg) {
                bgEl.style.backgroundImage = `url('${cfg.media.bgImg}')`;
            }

            // Dynamic CV PDF Link & Download Name
            const cvUrl = cfg.media.cvUrl || 'cv1nkus.pdf';
            const cvName = cfg.media.cvName || 'cv1nkus.pdf';
            const cvButtons = document.querySelectorAll('#download-cv, #nav-download-cv, #mobile-download-cv, a[href$=".pdf"]');
            cvButtons.forEach(btn => {
                btn.href = cvUrl;
                btn.setAttribute('download', cvName);
                if (cvUrl.startsWith('http')) {
                    btn.setAttribute('target', '_blank');
                } else {
                    btn.removeAttribute('target');
                }
            });
        }

        // 6. Animations
        if (cfg.animations) {
            const bgEl = document.getElementById('image-bg');
            if (bgEl) {
                if (cfg.animations.bgZoom === false) {
                    bgEl.style.animation = 'none';
                } else {
                    bgEl.style.animation = '';
                }
            }
            const auroraEl = document.querySelector('.aurora-bg');
            if (auroraEl) {
                auroraEl.style.display = cfg.animations.auroraBg === false ? 'none' : 'block';
            }
            const bokehEl = document.querySelector('.bokeh-bg');
            if (bokehEl) {
                bokehEl.style.display = cfg.animations.bokehBg === false ? 'none' : 'block';
            }
        }

        // 7. Projects Dynamic Sync
        if (cfg.projects && Array.isArray(cfg.projects) && cfg.projects.length > 0) {
            window.renderProjects(cfg.projects);
        } else {
            window.renderProjects(DEFAULT_PROJECTS);
        }

        // 8. Certificates Dynamic Sync
        if (cfg.certificates && Array.isArray(cfg.certificates) && cfg.certificates.length > 0) {
            window.renderCertificates(cfg.certificates);
        } else {
            window.renderCertificates(DEFAULT_CERTIFICATES);
        }
    };

    // Apply saved config immediately from localStorage
    try {
        const localSaved = localStorage.getItem('cv1nkus_site_config');
        if (localSaved) {
            window.applySiteConfig(JSON.parse(localSaved));
        } else {
            initTypewriter();
            if (window.renderCertificates) window.renderCertificates(DEFAULT_CERTIFICATES);
        }
    } catch(e) {
        initTypewriter();
        if (window.renderCertificates) window.renderCertificates(DEFAULT_CERTIFICATES);
    }

    // =========================================
    // 1.8. DEFAULT PROJECTS & DYNAMIC RENDERER
    // =========================================
    const DEFAULT_PROJECTS = [
        {
            id: "proj_1",
            title: "Portal Energi - Hall of Fame",
            category: "web",
            desc: "Portal informasi pusat untuk pemenang training online tahun 2026. Dilengkapi dengan daftar pemenang interaktif, dokumentasi Solar Photovoltaic, dan Energy AI Assistant untuk mendukung pengembangan kompetensi tim.",
            tech: "Tailwind, Three.js, Firebase",
            image: "images/portal-energi.png",
            link: "https://irenergyportal.vercel.app/"
        },
        {
            id: "proj_2",
            title: "Interactive 3D Portfolio",
            category: "web",
            desc: "Portfolio website pribadi dengan pengalaman pengguna yang imersif. Menggunakan Three.js untuk animasi 3D robot, Terminal CLI interaktif, dan integrasi Firebase untuk Guestbook realtime.",
            tech: "Tailwind, Three.js, Firebase, ChartJS",
            image: "images/portfolio-v3.webp",
            link: "https://indra1nkuss.github.io/cv1nkus/"
        },
        {
            id: "proj_3",
            title: "Pendataan Mesin V2",
            category: "web",
            desc: "Sistem manajemen pendataan mesin industri untuk menentukan ENPI (Energy Performance Indicator) dan SEU (Significant Energy Use) secara akurat per area maupun keseluruhan. Membantu optimasi konsumsi energi di lingkungan pabrik.",
            tech: "Laravel, MySQL, Bootstrap",
            image: "images/pendataan-mesin.webp",
            link: "https://pendataanmesinv2.great-site.net/login"
        },
        {
            id: "proj_4",
            title: "UAS Cashflow App",
            category: "mobile",
            desc: "Aplikasi pencatat keuangan (Cashflow) berbasis mobile. Dibangun menggunakan Flutter dengan integrasi Firebase Authentication dan Realtime Database untuk pengelolaan data pemasukan dan pengeluaran secara efisien.",
            tech: "Flutter, Firebase, Dart",
            image: "images/cashflow-app.webp",
            link: "https://github.com/Julianarwansah/uas_cashflow_app"
        }
    ];

    window.escapeHtml = function(str) {
        return str ? String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : '';
    };

    window.renderProjects = function(projects) {
        const grid = document.getElementById('project-grid');
        if (!grid) return;

        const list = (projects && Array.isArray(projects) && projects.length > 0) ? projects : DEFAULT_PROJECTS;

        grid.innerHTML = list.map(p => {
            const techBadges = (p.tech || '').split(',').map(t => t.trim()).filter(Boolean).map(t => {
                return `<span class="text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">${escapeHtml(t)}</span>`;
            }).join(' ');

            const safeLink = p.link || '#';

            return `
                <div class="project-card group cursor-pointer w-[85vw] md:w-[450px] flex-shrink-0 project-collage-item" 
                     data-category="${p.category || 'web'}" 
                     data-title="${escapeHtml(p.title)}"
                     data-desc="${escapeHtml(p.desc)}"
                     data-tech="${escapeHtml(p.tech)}"
                     data-image="${p.image}"
                     data-link="${escapeHtml(safeLink)}"
                     onclick="openModal(this)">
                    <div class="p-3.5 pb-0">
                        <div class="aspect-[16/10] overflow-hidden relative rounded-xl border border-[#173B3F]/10 shadow-sm">
                            <img src="${p.image}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-700">
                            <div class="absolute inset-0 bg-[#173B3F]/30 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                                <span class="bg-primary text-white px-5 py-2 rounded-full font-bold text-sm shadow-lg flex items-center gap-2">
                                    <span>Lihat Detail</span> <i class="fas fa-arrow-right text-xs"></i>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="p-7 pt-5">
                        <h3 class="text-2xl font-bold text-[#173B3F] mb-3 group-hover:text-primary transition">${escapeHtml(p.title)}</h3>
                        <p class="text-[#3A5A5E] text-sm mb-6 leading-relaxed line-clamp-2">${escapeHtml(p.desc)}</p>
                        <div class="flex gap-2 flex-wrap">
                            ${techBadges}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Re-bind filter logic
        initProjectFiltering();

        // Refresh GSAP ScrollTrigger
        if (typeof ScrollTrigger !== 'undefined') {
            setTimeout(() => {
                ScrollTrigger.refresh();
            }, 100);
        }
    };

    // =========================================
    // 1.9. DEFAULT CERTIFICATES & DYNAMIC RENDERER
    // =========================================
    const DEFAULT_CERTIFICATES = [
        {
            id: "cert_1",
            title: "AWS Certified Solutions Architect",
            issuer: "Amazon Web Services",
            issueDate: "Jan 2023",
            credentialUrl: "https://aws.amazon.com/verification",
            icon: "fas fa-certificate",
            image: ""
        },
        {
            id: "cert_2",
            title: "Full Stack Developer Bootcamp",
            issuer: "Dicoding Indonesia",
            issueDate: "Dec 2022",
            credentialUrl: "https://www.dicoding.com/certificates",
            icon: "fas fa-graduation-cap",
            image: ""
        }
    ];

    window.renderCertificates = function(certificates) {
        const grid = document.getElementById('certificates-grid');
        if (!grid) return;

        const list = (certificates && Array.isArray(certificates) && certificates.length > 0) ? certificates : DEFAULT_CERTIFICATES;

        grid.innerHTML = list.map(cert => {
            const hasLink = cert.credentialUrl && cert.credentialUrl !== '#' && cert.credentialUrl.trim() !== '';
            const linkHtml = hasLink ? `
                <a href="${escapeHtml(cert.credentialUrl)}" target="_blank" rel="noopener noreferrer" class="text-xs text-primary hover:text-[#173B3F] transition flex items-center gap-1.5 font-semibold group/link">
                    <span>Verifikasi</span> <i class="fas fa-arrow-up-right-from-square text-[10px] group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"></i>
                </a>
            ` : '';

            const visualIcon = cert.image ? `
                <img src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.title)}" class="w-full h-full object-cover rounded-xl">
            ` : `
                <i class="${escapeHtml(cert.icon || 'fas fa-certificate')} text-2xl sm:text-3xl"></i>
            `;

            return `
                <div class="flex items-center glass-card p-6 sm:p-8 rounded-2xl reveal hover:border-primary/40 transition duration-300 group">
                    <div class="bg-primary/20 p-3 sm:p-4 rounded-2xl mr-5 sm:mr-6 text-primary shadow-lg shadow-primary/10 flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center group-hover:scale-110 transition duration-300 overflow-hidden">
                        ${visualIcon}
                    </div>
                    <div class="flex-1 min-w-0">
                        <h3 class="text-[#173B3F] font-bold text-lg sm:text-xl mb-1 line-clamp-1 group-hover:text-primary transition">${escapeHtml(cert.title)}</h3>
                        <p class="text-[#3A5A5E] text-sm mb-2 line-clamp-1">${escapeHtml(cert.issuer || '-')}</p>
                        <div class="flex items-center justify-between flex-wrap gap-2 pt-1 border-t border-[#173B3F]/10">
                            <p class="text-[10px] font-bold uppercase tracking-widest text-primary">Issued: ${escapeHtml(cert.issueDate || '-')}</p>
                            ${linkHtml}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        if (typeof ScrollTrigger !== 'undefined') {
            setTimeout(() => {
                ScrollTrigger.refresh();
            }, 100);
        }
    };

    // =========================================
    // 2. MODAL LOGIC
    // =========================================
    window.openModal = (card) => {
        const modal = document.getElementById('project-modal');
        if (!modal) return;

        document.getElementById('modal-title').textContent = card.dataset.title || '';
        document.getElementById('modal-desc').textContent = card.dataset.desc || '';
        document.getElementById('modal-image').src = card.dataset.image || '';

        const catEl = document.getElementById('modal-category');
        if (catEl) {
            const cat = card.dataset.category || 'Web App';
            catEl.textContent = cat === 'mobile' ? 'Mobile App' : (cat === 'web' ? 'Web App' : cat.toUpperCase());
        }
        
        const linkEl = document.getElementById('modal-link');
        const liveUrl = card.dataset.link;
        if (linkEl) {
            if (liveUrl && liveUrl !== '#' && liveUrl !== 'undefined') {
                linkEl.href = liveUrl;
                linkEl.style.display = 'inline-flex';
                linkEl.target = '_blank';
                linkEl.rel = 'noopener noreferrer';
                linkEl.innerHTML = '<span>Kunjungi Website / Live Demo</span> <i class="fas fa-arrow-up-right-from-square text-xs ml-2"></i>';
            } else {
                linkEl.href = '#';
                linkEl.style.display = 'none';
            }
        }
        
        const techContainer = document.getElementById('modal-tech');
        if (techContainer) {
            techContainer.innerHTML = '';
            (card.dataset.tech || '').split(',').forEach(t => {
                if (!t.trim()) return;
                const span = document.createElement('span');
                span.className = 'px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-semibold';
                span.textContent = t.trim();
                techContainer.appendChild(span);
            });
        }

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        if (window.lenis) window.lenis.stop();
    };

    window.closeModal = () => {
        const modal = document.getElementById('project-modal');
        if (modal) modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
        if (window.lenis) window.lenis.start();
    };

    // Close modal on Escape key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            window.closeModal();
        }
    });

    // =========================================
    // 2.5. PROJECT FILTERING
    // =========================================
    function initProjectFiltering() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        const projectCards = document.querySelectorAll('.project-card');

        filterBtns.forEach(btn => {
            // Remove previous listeners by cloning
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            newBtn.addEventListener('click', () => {
                // Smooth scroll to projects
                const projSec = document.getElementById('projects');
                if (window.lenis && projSec) {
                    window.lenis.scrollTo(projSec, { offset: -60, duration: 1.2 });
                } else if (projSec) {
                    projSec.scrollIntoView({ behavior: 'smooth' });
                }

                // Reset button states
                document.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('active', 'bg-primary', 'bg-primary/20', 'text-white', 'border-primary');
                    b.classList.add('text-[#3A5A5E]', 'border-[#173B3F]/15');
                });
                
                newBtn.classList.remove('text-[#3A5A5E]', 'border-[#173B3F]/15');
                newBtn.classList.add('active', 'bg-primary', 'text-white', 'border-primary');

                const filterValue = newBtn.getAttribute('data-filter');
                document.querySelectorAll('.project-card').forEach(card => {
                    if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });

                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.refresh();
                }
            });
        });
    }
    initProjectFiltering();

    // =========================================
    // 3. REVEAL, NAVBAR, UI EXTENSIONS
    // =========================================
    const revealElements = document.querySelectorAll('.reveal');
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    const updateUIOnScroll = (y) => {
        const scrolled = y || window.scrollY;

        // Navbar
        if (scrolled > 50) {
            navbar.classList.add('scrolled');
            navbar.classList.remove('py-4');
            navbar.classList.add('py-2');
        } else {
            navbar.classList.remove('scrolled');
            navbar.classList.remove('py-2');
            navbar.classList.add('py-4');
        }

        // Scroll Progress
        if (scrollProgress) {
            const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrollPercent = (scrolled / docHeight) * 100;
            scrollProgress.style.width = `${scrollPercent}%`;
        }

        // Back to Top Button
        if (backToTopBtn) {
            if (scrolled > 300) {
                backToTopBtn.classList.remove('opacity-0', 'translate-y-10', 'pointer-events-none');
                backToTopBtn.classList.add('opacity-100', 'translate-y-0');
            } else {
                backToTopBtn.classList.add('opacity-0', 'translate-y-10', 'pointer-events-none');
                backToTopBtn.classList.remove('opacity-100', 'translate-y-0');
            }
        }

        // Reveal elements (using IntersectionObserver is better, but keep for compat)
        revealElements.forEach((reveal) => {
            const elementTop = reveal.getBoundingClientRect().top;
            if (elementTop < window.innerHeight - 100) {
                reveal.classList.add('active');
            }
        });
    };

    // Initial call
    updateUIOnScroll(window.scrollY);

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            if (window.lenis) {
                window.lenis.scrollTo(0, { duration: 1.1 });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    // Mobile Menu
    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    if (menuToggle && mobileNav) {
        menuToggle.addEventListener('click', () => {
            mobileNav.classList.remove('-translate-y-full', 'opacity-0');
            document.body.style.overflow = 'hidden';
            if (window.lenis) window.lenis.stop();
            // Stagger animate nav items
            const navItems = mobileNav.querySelectorAll('nav a.mobile-link');
            navItems.forEach((item, i) => {
                item.style.opacity = '0';
                item.style.transform = 'translateX(-20px)';
                setTimeout(() => {
                    item.style.transition = 'opacity 0.35s cubic-bezier(0.16,1,0.3,1), transform 0.35s cubic-bezier(0.16,1,0.3,1)';
                    item.style.opacity = '1';
                    item.style.transform = 'translateX(0)';
                }, 150 + i * 60);
            });
        });

        menuClose.addEventListener('click', () => {
            mobileNav.classList.add('-translate-y-full', 'opacity-0');
            document.body.style.overflow = '';
            if (window.lenis) window.lenis.start();
        });

        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileNav.classList.add('-translate-y-full', 'opacity-0');
                document.body.style.overflow = '';
                if (window.lenis) window.lenis.start();
            });
        });
    }

    // Custom cursor removed — native system cursor active everywhere

    // 3D Tilt Effect (GSAP-powered so it never overwrites scroll parallax Y)
    if (typeof gsap !== 'undefined' && window.innerWidth >= 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let activeTiltCard = null;
        document.addEventListener('mousemove', (e) => {
            const card = e.target.closest('.tilt-element, .project-card');
            if (activeTiltCard && activeTiltCard !== card) {
                gsap.to(activeTiltCard, { rotationX: 0, rotationY: 0, scale: 1, duration: 0.45, ease: 'power2.out' });
                activeTiltCard = null;
            }
            if (!card) return;
            activeTiltCard = card;
            const rect = card.getBoundingClientRect();
            const tiltY = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 7;
            const tiltX = ((rect.height / 2 - (e.clientY - rect.top)) / (rect.height / 2)) * 7;
            gsap.to(card, {
                transformPerspective: 1000,
                rotationX: tiltX,
                rotationY: tiltY,
                scale: 1.015,
                duration: 0.35,
                ease: 'power2.out'
            });
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            if (activeTiltCard) {
                gsap.to(activeTiltCard, { rotationX: 0, rotationY: 0, scale: 1, duration: 0.45, ease: 'power2.out' });
                activeTiltCard = null;
            }
        });
    }

    // =========================================
    // 5. MAGNETIC CURSOR EFFECT (GSAP Smooth)
    // =========================================
    if (typeof gsap !== 'undefined' && window.innerWidth >= 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const magneticTargets = document.querySelectorAll('.magnetic, .nav-download-btn, .social-link');
        magneticTargets.forEach(el => {
            const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
            const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = (e.clientX - rect.left - rect.width / 2) * 0.32;
                const y = (e.clientY - rect.top - rect.height / 2) * 0.32;
                xTo(x);
                yTo(y);
            });
            el.addEventListener('mouseleave', () => {
                xTo(0);
                yTo(0);
            });
        });
    }

    // =========================================
    // 9. GUESTBOOK (FIREBASE)
    // =========================================
    const firebaseConfig = {
        apiKey: "AIzaSyC9JkHeCRkgHuw5_YHhC7W5c8TpEge_OWY",
        authDomain: "cvsaya-e0996.firebaseapp.com",
        projectId: "cvsaya-e0996",
        databaseURL: "https://cvsaya-e0996-default-rtdb.asia-southeast1.firebasedatabase.app/",
        storageBucket: "cvsaya-e0996.firebasestorage.app",
        messagingSenderId: "477452657261",
        appId: "1:477452657261:web:1d349552b452422db5d564"
    };

    if (typeof firebase !== 'undefined' && firebaseConfig.apiKey !== "YOUR_API_KEY") {
        try {
            firebase.initializeApp(firebaseConfig);
            const database = firebase.database();

            // Realtime Sync with Admin Control Hub
            const siteConfigRef = database.ref('site_config');
            siteConfigRef.on('value', (snap) => {
                const cloudConfig = snap.val();
                if (cloudConfig) {
                    window.applySiteConfig(cloudConfig);
                    try {
                        localStorage.setItem('cv1nkus_site_config', JSON.stringify(cloudConfig));
                    } catch(e) {}
                }
            });

            const guestbookRef = database.ref('guestbook');

            // =========================================
            // 9b. ANALYTICS: TOTAL VISITS & LIVE PRESENCE
            // =========================================
            const totalVisitsRef = database.ref('analytics/totalVisits');
            try {
                if (!sessionStorage.getItem('cv1nkus_visit_counted')) {
                    totalVisitsRef.transaction((current) => (current || 0) + 1)
                        .then((result) => {
                            if (result.committed) {
                                sessionStorage.setItem('cv1nkus_visit_counted', '1');
                            }
                        })
                        .catch((err) => console.warn('Visit count skipped:', err));
                }
            } catch (e) {
                console.warn('sessionStorage unavailable for visit count:', e);
            }

            let sessionId = '';
            try {
                sessionId = sessionStorage.getItem('cv1nkus_session_id');
                if (!sessionId) {
                    sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
                    sessionStorage.setItem('cv1nkus_session_id', sessionId);
                }
            } catch (e) {
                sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
            }
            const onlineSessionRef = database.ref('analytics/online/' + sessionId);

            database.ref(".info/connected").on("value", (snap) => {
                if (snap.val() === true) {
                    console.log("Firebase Connection Status: Connected");
                    onlineSessionRef.onDisconnect().remove().then(() => {
                        onlineSessionRef.set({
                            connectedAt: firebase.database.ServerValue.TIMESTAMP
                        });
                    }).catch((err) => console.warn('Presence setup failed:', err));
                } else {
                    console.warn("Firebase Connection Status: Disconnected");
                }
            });

            const guestbookForm = document.getElementById('guestbook-form');
            const guestbookMessages = document.getElementById('comments-container');

            if (guestbookForm) {
                guestbookForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    
                    const name = document.getElementById('guest-name').value;
                    const message = document.getElementById('guest-message').value;

                    guestbookRef.push({
                        name: name,
                        message: message,
                        timestamp: Date.now()
                    }).then(() => {
                        guestbookForm.reset();
                        showToast("Pesan Anda telah berhasil dikirim!");
                    }).catch((err) => {
                        console.error("Push failed:", err);
                    });
                });
            }

            guestbookRef.on('child_added', (snapshot) => {
                const emptyEl = document.getElementById('guestbook-empty');
                if (emptyEl) emptyEl.remove();
                const data = snapshot.val();
                const initials = data.name ? data.name.charAt(0).toUpperCase() : '?';
                const messageElement = document.createElement('div');
                messageElement.className = 'p-5 rounded-2xl bg-white/75 backdrop-blur-md border border-[#173B3F]/10 mb-4 shadow-sm comment-card animate-fade-in';
                messageElement.innerHTML = `
                    <div class="flex gap-4">
                        <div class="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold border border-primary/30 flex-shrink-0">
                            ${initials}
                        </div>
                        <div class="flex-1">
                            <div class="flex justify-between items-center mb-1">
                                <h4 class="text-[#173B3F] font-bold text-base">${data.name}</h4>
                                <span class="text-[10px] text-slate-500 uppercase tracking-widest">
                                    ${new Date(data.timestamp).toLocaleDateString()}
                                </span>
                            </div>
                            <p class="text-[#3A5A5E] text-sm leading-relaxed">${data.message}</p>
                        </div>
                    </div>
                `;
                guestbookMessages.prepend(messageElement);
            });
        } catch (error) {
            console.error("Firebase Error:", error);
        }
    }

    // =========================================
    // 10. STATS COUNTER
    // =========================================
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    const startCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText.replace('+', '');
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 1);
                } else {
                    counter.innerText = target + "+";
                }
            };
            updateCount();
        });
    };

    const observerOptions = { threshold: 0.5 };
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startCounters();
                counterObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const statsSection = document.querySelector('#about');
    if (statsSection) counterObserver.observe(statsSection);


    // =========================================
    // 12a. GSAP INTRO & LOGO ANIMATION (all devices – lightweight, once)
    // =========================================
    if (typeof gsap !== 'undefined') {
        const introTl = gsap.timeline();
        introTl.from("body", { opacity: 0, duration: 0.3 })
               .from(".mesh-bg", { scale: 0.95, opacity: 0, duration: 0.8, ease: "power3.out" })
               .from("#logo-glow", { scale: 0, opacity: 0, duration: 1, ease: "power2.out" }, "-=0.3")
               .from("#logo-svg .st-a, #logo-svg .st-b", { scaleY: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.7, stagger: 0.1, ease: "power3.out" }, "-=0.6")
               .from("#logo-svg .p-tl, #logo-svg .p-br", { scale: 0, opacity: 0, transformOrigin: "center", duration: 0.6, stagger: 0.1, ease: "power3.out" }, "-=0.4")
               .from("#logo-svg .p-tr, #logo-svg .p-bl", { scale: 0, opacity: 0, transformOrigin: "center", duration: 0.6, stagger: 0.1, ease: "power3.out" }, "-=0.4")
               .from("#logo-wordmark", { x: -25, opacity: 0, duration: 0.75, ease: "power3.out" }, "-=0.4")
               .from("#hero-visual .hero-brand > *:not(#gsap-logo)", { y: 25, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }, "-=0.3")
               .from("#home .hero-heading", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=0.5")
               .from("#home p", { y: 20, opacity: 0, duration: 0.6, ease: "power2.out" }, "-=0.4")
               .from("#home .social-link", { y: 20, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" }, "-=0.3")
               .from("#home .btn-primary, #home .btn-download", { y: 20, opacity: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" }, "-=0.2");

        // Subtle idle floating on the geometric mark & abstract hero prisms
        gsap.to("#logo-svg", { y: -5, duration: 3.0, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to("#logo-glow", { scale: 1.06, opacity: 0.65, duration: 3.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(".hero-orb-1", { y: -12, rotation: 22, duration: 4.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(".hero-orb-2", { y: 10, rotation: -12, duration: 3.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(".hero-orb-3", { y: -8, rotation: 18, duration: 4.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(".spatial-sphere-1", { y: -14, duration: 4.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }

    // =========================================
    // 12b. GSAP SCROLLTRIGGER & ELEGANT REVEALS
    // =========================================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);

        // Elegant fade-in-up stagger reveals for headings and cards
        gsap.utils.toArray('.reveal').forEach((el) => {
            gsap.fromTo(el, 
                { opacity: 0, y: 35 },
                { 
                    opacity: 1, 
                    y: 0, 
                    duration: 1.0, 
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: el,
                        start: "top 88%",
                        toggleActions: "play none none none"
                    }
                }
            );
        });

        // =========================================
        // 12c. PARALLAX ANIMATION, SPATIAL 3D & GLASS SHEEN
        // =========================================
        const prefersReducedParallax = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReducedParallax) {
            // 1. Multi-layer Background & Spatial 3D Objects Parallax (Strong, Smooth)
            gsap.to('.aurora-bg', {
                yPercent: 18,
                xPercent: -6,
                ease: 'none',
                scrollTrigger: {
                    trigger: 'body',
                    start: 'top top',
                    end: 'bottom bottom',
                    scrub: 1.2
                }
            });

            if (document.querySelector('.spatial-prism-1')) {
                gsap.to('.spatial-prism-1', {
                    y: -260,
                    rotationZ: 48,
                    ease: 'none',
                    scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.3 }
                });
            }
            if (document.querySelector('.spatial-sphere-1')) {
                gsap.to('.spatial-sphere-1', {
                    y: -210,
                    x: -36,
                    ease: 'none',
                    scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.1 }
                });
            }
            if (document.querySelector('.spatial-prism-2')) {
                gsap.to('.spatial-prism-2', {
                    y: 230,
                    rotationZ: -44,
                    ease: 'none',
                    scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.5 }
                });
            }

            const orbDepths = [
                { selector: '.bokeh-bg .orb-1', y: -360 },
                { selector: '.bokeh-bg .orb-2', y: 380 },
                { selector: '.bokeh-bg .orb-3', y: -420 },
                { selector: '.bokeh-bg .orb-4', y: 310 },
                { selector: '.bokeh-bg .orb-5', y: -280 }
            ];
            orbDepths.forEach(({ selector, y }) => {
                const el = document.querySelector(selector);
                if (el) {
                    gsap.to(el, {
                        y,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: 'body',
                            start: 'top top',
                            end: 'bottom bottom',
                            scrub: 1.4
                        }
                    });
                }
            });

            // Desktop-only Rich Depth Parallax, Mouse Parallax & Glass Sheen
            const parallaxMM = gsap.matchMedia();
            parallaxMM.add('(min-width: 768px)', () => {
                // Interactive Glass Sheen on Hover (pointer light reflection)
                document.addEventListener('mousemove', (e) => {
                    const card = e.target.closest('.glass-card, .project-card');
                    if (!card) return;
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
                }, { passive: true });

                // Hero Multi-Depth Scroll Parallax
                const heroVisual = document.getElementById('hero-visual');
                if (heroVisual) {
                    gsap.to('#hero-brand-container', {
                        y: -125,
                        scale: 0.95,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: '#home',
                            start: 'top top',
                            end: 'bottom top',
                            scrub: 1
                        }
                    });

                    gsap.to('#home .hero-grid', {
                        y: 95,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: '#home',
                            start: 'top top',
                            end: 'bottom top',
                            scrub: 1.2
                        }
                    });

                    gsap.to('#home .hero-orb-1', {
                        y: -190, x: -45, rotation: 35, ease: 'none',
                        scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.9 }
                    });
                    gsap.to('#home .hero-orb-2', {
                        y: -230, x: 55, ease: 'none',
                        scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 1.2 }
                    });
                    gsap.to('#home .hero-orb-3', {
                        y: 120, x: -35, rotation: -35, ease: 'none',
                        scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 1.1 }
                    });

                    gsap.to('#home .hero-heading, #hero-subtitle', {
                        y: -50,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: '#home',
                            start: 'top top',
                            end: 'bottom top',
                            scrub: 1.1
                        }
                    });

                    // Hero Interactive Mouse Parallax & 3D Tilt
                    const homeSection = document.getElementById('home');
                    const brandEl = document.getElementById('hero-brand-container');
                    if (homeSection && brandEl) {
                        const xBrand = gsap.quickTo(brandEl, 'x', { duration: 0.55, ease: 'power2.out' });
                        const rotYBrand = gsap.quickTo(brandEl, 'rotationY', { duration: 0.55, ease: 'power2.out' });
                        gsap.set(brandEl, { transformPerspective: 1000 });
                        const rotXBrand = gsap.quickTo(brandEl, 'rotationX', { duration: 0.55, ease: 'power2.out' });

                        homeSection.addEventListener('mousemove', (e) => {
                            const nx = (e.clientX / window.innerWidth - 0.5) * 2;
                            const ny = (e.clientY / window.innerHeight - 0.5) * 2;
                            xBrand(nx * 20);
                            rotYBrand(nx * 8);
                            rotXBrand(-ny * 8);
                        });

                        homeSection.addEventListener('mouseleave', () => {
                            xBrand(0);
                            rotYBrand(0);
                            rotXBrand(0);
                        });
                    }
                }

                // About Section Depth Parallax (Card + Floating Vision Badge)
                const aboutSec = document.getElementById('about');
                if (aboutSec) {
                    gsap.fromTo('#tilt-card',
                        { y: 75 },
                        {
                            y: -75,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#about',
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: 1.1
                            }
                        }
                    );

                    gsap.fromTo('#vision-badge',
                        { y: 45 },
                        {
                            y: -24,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#about',
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: 0.9
                            }
                        }
                    );

                    gsap.fromTo('#profile-img',
                        { scale: 1.1 },
                        {
                            scale: 1.0,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#about',
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: 1.3
                            }
                        }
                    );
                }

                // Skills Marquee Skew/Shift on Scroll
                const marqueeCont = document.querySelector('#skills .marquee-container');
                if (marqueeCont) {
                    gsap.fromTo(marqueeCont,
                        { x: 40 },
                        {
                            x: -40,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#skills',
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: 1.2
                            }
                        }
                    );
                }

                // Tech Stack Dual-Column Staggered Parallax
                const techCols = document.querySelectorAll('#tech-stack .grid > div');
                if (techCols.length >= 2) {
                    gsap.fromTo(techCols[0],
                        { y: 25 },
                        {
                            y: -20,
                            ease: 'none',
                            scrollTrigger: { trigger: '#tech-stack', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
                        }
                    );
                    gsap.fromTo(techCols[1],
                        { y: 50 },
                        {
                            y: -30,
                            ease: 'none',
                            scrollTrigger: { trigger: '#tech-stack', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
                        }
                    );
                }

                // Terminal Depth Scale-In
                const terminalBox = document.querySelector('#terminal-section .max-w-2xl');
                if (terminalBox) {
                    gsap.fromTo(terminalBox,
                        { y: 40, scale: 0.94 },
                        {
                            y: 0,
                            scale: 1,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#terminal-section',
                                start: 'top 90%',
                                end: 'center center',
                                scrub: 1
                            }
                        }
                    );
                }

                // Certificates Staggered Vertical Parallax
                const certCards = document.querySelectorAll('#certificates-grid > div');
                certCards.forEach((card, idx) => {
                    gsap.fromTo(card,
                        { y: idx % 2 === 0 ? 30 : 55 },
                        {
                            y: idx % 2 === 0 ? -15 : -25,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#certificates',
                                start: 'top bottom',
                                end: 'bottom top',
                                scrub: 1.2
                            }
                        }
                    );
                });

                // Contact Dual-Column Parallax
                const contactCols = document.querySelectorAll('#contact .grid > div');
                if (contactCols.length >= 2) {
                    gsap.fromTo(contactCols[0],
                        { y: 30 },
                        {
                            y: -20,
                            ease: 'none',
                            scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
                        }
                    );
                    gsap.fromTo(contactCols[1],
                        { y: 55 },
                        {
                            y: -25,
                            ease: 'none',
                            scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom top', scrub: 1.2 }
                        }
                    );
                }
            });
        }

        // Horizontal Scroll Collage for Projects
        let projectsContainer = document.querySelector(".projects-container");
        let projectsWrapper = document.querySelector(".projects-wrapper");

        if (projectsContainer && projectsWrapper) {
            let mm = gsap.matchMedia();
            mm.add("(min-width: 768px)", () => {
                const getScrollAmount = () => projectsContainer.scrollWidth - window.innerWidth + (window.innerWidth * 0.1);

                const tween = gsap.to(projectsContainer, {
                    x: () => -getScrollAmount(),
                    ease: "none",
                    force3D: true
                });
                ScrollTrigger.create({
                    trigger: projectsWrapper,
                    start: "top top",
                    end: () => `+=${getScrollAmount()}`,
                    pin: true,
                    animation: tween,
                    scrub: 1,
                    invalidateOnRefresh: true,
                    anticipatePin: 1,
                    onUpdate: (self) => {
                        const fill = document.getElementById('project-scroll-fill');
                        if (fill) fill.style.width = (self.progress * 100) + '%';
                    }
                });

                // Inner Image Window Parallax during Horizontal Scroll
                projectsContainer.querySelectorAll('.project-card img').forEach(img => {
                    gsap.fromTo(img,
                        { scale: 1.12, xPercent: -5 },
                        {
                            scale: 1.12,
                            xPercent: 5,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: img.closest('.project-card'),
                                containerAnimation: tween,
                                start: 'left right',
                                end: 'right left',
                                scrub: true
                            }
                        }
                    );
                });

                // Refresh once after all images load for accurate widths
                let imagesLoaded = 0;
                const totalImages = projectsContainer.querySelectorAll('img').length;
                if (totalImages > 0) {
                    projectsContainer.querySelectorAll('img').forEach(img => {
                        if (img.complete) {
                            imagesLoaded++;
                            if (imagesLoaded === totalImages) ScrollTrigger.refresh();
                        } else {
                            img.addEventListener('load', () => {
                                imagesLoaded++;
                                if (imagesLoaded === totalImages) ScrollTrigger.refresh();
                            }, { once: true });
                        }
                    });
                }
            });
        }
    }       // end if(gsap)

    // =========================================
    // 14. DOWNLOAD CV CONFETTI EFFECT
    // =========================================
    const btnDownload = document.getElementById("download-cv");
    if (btnDownload) {
        btnDownload.addEventListener("click", () => {
            const duration = 2000;
            const animationEnd = Date.now() + duration;
            const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 99999, colors: ['#FF8552', '#8CBDB1', '#B8F2E6', '#FFD5C2'] };

            function randomInRange(min, max) {
                return Math.random() * (max - min) + min;
            }

            const interval = setInterval(function() {
                const timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);

                const particleCount = 50 * (timeLeft / duration);
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
            }, 250);
        });
    }

    // =========================================
    // 15. GSAP TECH STACK STAGGER REVEAL (Replaces AOS)
    // =========================================
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo('.progress-item',
            { opacity: 0, y: 18 },
            {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.05,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: '#tech-stack',
                    start: 'top 82%',
                    toggleActions: 'play none none none'
                }
            }
        );
    }

    // =========================================
    // 16. SCROLL HANDLER (Ringan)
    // =========================================
    let rafId = false;
    let revealBatch;

    window.addEventListener('scroll', () => {
        if (!rafId) {
            rafId = true;
            requestAnimationFrame(() => {
                updateUIOnScroll(window.scrollY);
                rafId = false;
            });
        }
        clearTimeout(revealBatch);
        revealBatch = setTimeout(() => {
            revealElements.forEach((el) => {
                if (el.getBoundingClientRect().top < window.innerHeight - 100) {
                    el.classList.add('active');
                }
            });
        }, 120);
    }, { passive: true });

    // Smooth anchor navigation using Lenis / GSAP
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || !href.startsWith('#')) return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                if (window.lenis) {
                    window.lenis.scrollTo(target, { offset: -60, duration: 1.2 });
                } else {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
            const mobileNav = document.getElementById('mobile-nav');
            if (mobileNav) mobileNav.classList.add('-translate-y-full', 'opacity-0');
        });
    });

    // =========================================
    // 16b. ACTIVE NAV LINK SCROLLSPY
    // =========================================
    const navSections = document.querySelectorAll('section[id]');
    const desktopNavLinks = document.querySelectorAll('.nav-link[data-nav]');
    if (navSections.length > 0 && desktopNavLinks.length > 0) {
        const spyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    desktopNavLinks.forEach(link => {
                        if (link.getAttribute('data-nav') === id) {
                            link.classList.add('active');
                        } else {
                            link.classList.remove('active');
                        }
                    });
                }
            });
        }, { threshold: 0.25, rootMargin: "-70px 0px -40% 0px" });

        navSections.forEach(sec => spyObserver.observe(sec));
    }

    // =========================================
    // 17. PROGRESS BAR ANIMATION
    // =========================================
    const progressBars = document.querySelectorAll('.progress-bar-fill');
    if (progressBars.length) {
        const barObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const bar = entry.target;
                    const width = bar.getAttribute('data-width');
                    setTimeout(() => {
                        bar.style.width = width + '%';
                    }, 200);
                    barObserver.unobserve(bar);
                }
            });
        }, { threshold: 0.3 });

        progressBars.forEach(bar => barObserver.observe(bar));
    }


});
