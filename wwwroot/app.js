document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;

    const motionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const pointerQuery = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const canAnimate = () => !motionQuery.matches;

    /* =========================================
       ПЛАВНАЯ ПРОКРУТКА
    ========================================= */

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const href = link.getAttribute("href");

            if (!href || href === "#") return;

            const target = document.querySelector(href);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: canAnimate() ? "smooth" : "auto",
                block: "start"
            });
        });
    });

    /* =========================================
       АВТОМАТИЧЕСКАЯ НАВИГАЦИЯ
    ========================================= */

    const navigationLinks = document.querySelectorAll(
        ".navigation a"
    );

    const sections = Array.from(navigationLinks)
        .map(link => ({
            link,
            section: document.querySelector(
                link.getAttribute("href")
            )
        }))
        .filter(item => item.section);

    let activeSection = null;

    function updateNavigation() {
        const position =
            window.scrollY + window.innerHeight * 0.35;

        let current = sections[0];

        sections.forEach(item => {
            const top =
                item.section.getBoundingClientRect().top +
                window.scrollY;

            if (top <= position) {
                current = item;
            }
        });

        if (!current || current === activeSection) return;

        activeSection = current;

        sections.forEach(item => {
            item.link.removeAttribute("aria-current");
        });

        current.link.setAttribute(
            "aria-current",
            "location"
        );
    }

    /* =========================================
       АНИМАЦИЯ НОУТБУКА ПРИ ПРОКРУТКЕ
    ========================================= */

    const hero = document.querySelector(".hero");

    let scrollScheduled = false;

    function updateScrollEffects() {
        updateNavigation();

        if (!hero) return;

        if (!canAnimate()) {
            hero.style.setProperty("--scroll-progress", "0");
            return;
        }

        const rect = hero.getBoundingClientRect();

        const progress = Math.max(
            0,
            Math.min(1, -rect.top / rect.height)
        );

        hero.style.setProperty(
            "--scroll-progress",
            progress.toFixed(3)
        );
    }

    function requestScrollUpdate() {
        if (scrollScheduled) return;

        scrollScheduled = true;

        requestAnimationFrame(() => {
            updateScrollEffects();
            scrollScheduled = false;
        });
    }

    window.addEventListener(
        "scroll",
        requestScrollUpdate,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        requestScrollUpdate
    );

    updateScrollEffects();

    /* =========================================
       ЕДИНАЯ СИСТЕМА ПОЯВЛЕНИЯ ЭЛЕМЕНТОВ
    ========================================= */

    const revealGroups = [
        {
            selector: ".hero-label",
            delay: 0
        },
        {
            selector: ".hero-title span",
            delay: 100
        },
        {
            selector: ".hero-description",
            delay: 250
        },
        {
            selector: ".hero-buttons",
            delay: 350
        },
        {
            selector: ".features-intro .technical",
            delay: 0
        },
        {
            selector: ".section-title span",
            delay: 100
        },
        {
            selector: ".feature-card",
            delay: 100
        },
        {
            selector: ".about-content .technical",
            delay: 0
        },
        {
            selector: ".about-title span",
            delay: 100
        },
        {
            selector: ".about-description",
            delay: 200
        },
        {
            selector: ".about-content .button",
            delay: 300
        },
        {
            selector: ".about-art",
            delay: 150
        },
        {
            selector: ".advantages-label",
            delay: 0
        },
        {
            selector: ".advantage",
            delay: 100
        },
        {
            selector: ".footer-information",
            delay: 100
        }
    ];

    if ("IntersectionObserver" in window && canAnimate()) {
        root.classList.add("js-animations");

        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -30px 0px"
            }
        );

        revealGroups.forEach(group => {
            document.querySelectorAll(group.selector)
                .forEach((element, index) => {
                    element.classList.add("reveal");

                    element.style.setProperty(
                        "--delay",
                        `${group.delay * index}ms`
                    );

                    observer.observe(element);
                });
        });
    }

    /* =========================================
       МАГНИТНЫЕ КНОПКИ
    ========================================= */

    if (pointerQuery.matches && canAnimate()) {
        document.querySelectorAll(".button").forEach(button => {
            button.addEventListener("pointermove", event => {
                if (button.disabled) return;

                const rect = button.getBoundingClientRect();

                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;

                const moveX = (x - rect.width / 2) * 0.08;
                const moveY = (y - rect.height / 2) * 0.08;

                button.style.setProperty(
                    "--button-x",
                    `${moveX}px`
                );

                button.style.setProperty(
                    "--button-y",
                    `${moveY}px`
                );

                button.style.setProperty(
                    "--shine-x",
                    `${x}px`
                );

                button.style.setProperty(
                    "--shine-y",
                    `${y}px`
                );
            });

            button.addEventListener("pointerleave", () => {
                button.style.setProperty("--button-x", "0px");
                button.style.setProperty("--button-y", "0px");
            });
        });
    }

    /* =========================================
       ПОДСВЕТКА КАРТОЧЕК
    ========================================= */

    if (pointerQuery.matches && canAnimate()) {
        document.querySelectorAll(".feature-card")
            .forEach(card => {
                card.addEventListener("pointermove", event => {
                    const rect = card.getBoundingClientRect();

                    card.style.setProperty(
                        "--card-x",
                        `${event.clientX - rect.left}px`
                    );

                    card.style.setProperty(
                        "--card-y",
                        `${event.clientY - rect.top}px`
                    );
                });
            });
    }

    /* =========================================
       ПРОВЕРКА ИЗОБРАЖЕНИЙ
    ========================================= */

    document.querySelectorAll("img.asset").forEach(image => {
        function checkImage() {
            if (image.complete) {
                image.hidden = image.naturalWidth === 0;
            }
        }

        image.addEventListener("error", checkImage);

        image.addEventListener("load", () => {
            image.hidden = false;
        });

        checkImage();
    });

    /* =========================================
       ОКНО АВТОРИЗАЦИИ
    ========================================= */

    const loginDialog = document.querySelector("#loginDialog");

    const loginButtons = document.querySelectorAll(
        "[data-login]"
    );

    const closeLoginButton = document.querySelector(
        ".login-close"
    );

    const loginForm = document.querySelector("#loginForm");

    const loginError = document.querySelector("#loginError");

    const loginSubmit = loginForm
        ? loginForm.querySelector('button[type="submit"]')
        : null;

    let lastLoginButton = null;
    let closing = false;

    function openLoginDialog(button) {
        if (!loginDialog || loginDialog.open) return;

        lastLoginButton = button;

        if (loginError) {
            loginError.textContent = "";
        }

        if (typeof loginDialog.showModal === "function") {
            loginDialog.showModal();
        } else {
            loginDialog.setAttribute("open", "");
        }

        document.body.classList.add("dialog-open");

        requestAnimationFrame(() => {
            const firstInput = loginDialog.querySelector("input");

            if (firstInput) {
                firstInput.focus();
            }
        });
    }

    function closeLoginDialog() {
        if (!loginDialog || !loginDialog.open || closing) return;

        closing = true;

        const finishClose = () => {
            if (typeof loginDialog.close === "function") {
                loginDialog.close();
            } else {
                loginDialog.removeAttribute("open");
            }

            loginDialog.classList.remove("is-closing");

            document.body.classList.remove("dialog-open");

            closing = false;

            if (lastLoginButton) {
                lastLoginButton.focus();
            }
        };

        if (!canAnimate()) {
            finishClose();
            return;
        }

        loginDialog.classList.add("is-closing");

        window.setTimeout(finishClose, 250);
    }

    loginButtons.forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();
            openLoginDialog(button);
        });
    });

    if (closeLoginButton) {
        closeLoginButton.addEventListener(
            "click",
            closeLoginDialog
        );
    }

    if (loginDialog) {
        loginDialog.addEventListener("click", event => {
            if (event.target === loginDialog) {
                closeLoginDialog();
            }
        });

        loginDialog.addEventListener("cancel", event => {
            event.preventDefault();
            closeLoginDialog();
        });

        loginDialog.addEventListener("close", () => {
            document.body.classList.remove("dialog-open");
        });
    }

    /* =========================================
       АВТОРИЗАЦИЯ ASP.NET CORE
    ========================================= */

    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventDefault();

            const usernameInput = loginForm.querySelector(
                '[name="username"]'
            );

            const passwordInput = loginForm.querySelector(
                '[name="password"]'
            );

            if (!usernameInput || !passwordInput) return;

            const username = usernameInput.value.trim();
            const password = passwordInput.value;

            if (!username || !password) {
                if (loginError) {
                    loginError.textContent =
                        "Введите логин и пароль";
                }

                return;
            }

            if (loginError) {
                loginError.textContent = "";
            }

            if (loginSubmit) {
                loginSubmit.disabled = true;
            }

            try {
                const response = await fetch("/api/login", {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    credentials: "same-origin",

                    body: JSON.stringify({
                        username,
                        login: username,
                        password
                    })
                });

                let result = null;

                try {
                    result = await response.json();
                } catch {
                    result = null;
                }

                if (!response.ok) {
                    if (loginError) {
                        loginError.textContent =
                            result?.message ||
                            result?.error ||
                            "Неверный логин или пароль";
                    }

                    return;
                }

                window.location.href = "/projects.html";

            } catch {
                if (loginError) {
                    loginError.textContent =
                        "Не удалось подключиться к серверу";
                }

            } finally {
                if (loginSubmit) {
                    loginSubmit.disabled = false;
                }
            }
        });
    }
});