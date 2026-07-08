document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Scroll-triggered Fade In logic
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: stop observing once it has faded in
                // observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => observer.observe(el));

    // 2. Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 3. Mouse Follow Glow Effect for Body
    const cursorGlow = document.getElementById('cursor-glow');
    document.addEventListener('mousemove', (e) => {
        // Adjust the large cursor glow ring
        // Using requestAnimationFrame for smoother rendering could be added
        if(cursorGlow) {
            cursorGlow.style.left = `${e.clientX}px`;
            cursorGlow.style.top = `${e.clientY}px`;
            // Show it once the mouse moves
            cursorGlow.style.opacity = '1';
        }
    });

    document.addEventListener('mouseleave', () => {
        if(cursorGlow) {
            cursorGlow.style.opacity = '0';
        }
    });

    // 4. Card Hover Glow Effect
    const cards = document.querySelectorAll('.glass-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // 5. Space Interactive Canvas
    const canvas = document.getElementById('space-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;

        let particles = [];
        // Track smoothed mouse position for more fluid movement
        const targetMouse = { x: -1000, y: -1000 };
        const mouse = { x: -1000, y: -1000 };

        window.addEventListener('resize', () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            createParticles();
        });

        document.addEventListener('mousemove', (e) => {
            targetMouse.x = e.clientX;
            targetMouse.y = e.clientY;
        });

        class Particle {
            constructor() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.5 + 0.5;
                this.baseX = this.x;
                this.baseY = this.y;
                this.density = (Math.random() * 20) + 5; // Variation in flow speed
                this.angle = Math.random() * 360;
                this.speed = Math.random() * 0.1 + 0.05;
            }

            draw() {
                ctx.fillStyle = `rgba(200, 240, 255, ${this.size * 0.4})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();
            }

            update() {
                // Smoothly orbit/float
                this.angle += this.speed * 0.02;
                let floatX = Math.cos(this.angle) * 15;
                let floatY = Math.sin(this.angle) * 15;

                // Mouse interaction distance
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                const maxDistance = 250;
                
                if (distance < maxDistance) {
                    // Pull particles gently towards cursor to create a space dust trail effect
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    let force = (maxDistance - distance) / maxDistance;
                    let moveX = forceDirectionX * force * this.density * 0.4;
                    let moveY = forceDirectionY * force * this.density * 0.4;
                    
                    this.x += moveX;
                    this.y += moveY;
                } else {
                    // Return slowly to origin base + float
                    if (this.x !== this.baseX + floatX) {
                        let diffX = this.x - (this.baseX + floatX);
                        this.x -= diffX / 40;
                    }
                    if (this.y !== this.baseY + floatY) {
                        let diffY = this.y - (this.baseY + floatY);
                        this.y -= diffY / 40;
                    }
                }
            }
        }

        function createParticles() {
            particles = [];
            // Optimize count for performance based on screen area
            let numberOfParticles = Math.min((width * height) / 12000, 150);
            for (let i = 0; i < numberOfParticles; i++) {
                particles.push(new Particle());
            }
        }

        function animate() {
            requestAnimationFrame(animate);
            ctx.clearRect(0, 0, width, height);

            // Interpolate mouse movement for super smooth network follow
            mouse.x += (targetMouse.x - mouse.x) * 0.1;
            mouse.y += (targetMouse.y - mouse.y) * 0.1;

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
                particles[i].draw();
            }

            connect();
        }

        function connect() {
            for (let a = 0; a < particles.length; a++) {
                // Connection to mouse (constellation / web effect)
                let dxm = particles[a].x - mouse.x;
                let dym = particles[a].y - mouse.y;
                let distanceMouse = Math.sqrt(dxm * dxm + dym * dym);
                
                if(distanceMouse < 200) {
                    let opacity = 1 - (distanceMouse / 200);
                    ctx.strokeStyle = `rgba(192, 132, 252, ${opacity * 0.6})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }

                // Connections between nearby particles
                for (let b = a; b < particles.length; b++) {
                    let dx = particles[a].x - particles[b].x;
                    let dy = particles[a].y - particles[b].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 100) {
                        let opacityValue = 1 - (distance / 100);
                        ctx.strokeStyle = `rgba(100, 200, 255, ${opacityValue * 0.15})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        createParticles();
        animate();
    }

    // 6. Language Toggle Logic
    if (typeof translations !== 'undefined') {
        const langBtns = document.querySelectorAll('.lang-btn');
        langBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetLang = e.target.getAttribute('data-lang');
                
                // Update active state
                langBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Translate text elements
                document.querySelectorAll('[data-i18n]').forEach(el => {
                    const key = el.getAttribute('data-i18n');
                    if (translations[targetLang] && translations[targetLang][key]) {
                        el.innerText = translations[targetLang][key];
                    }
                });
                
                // Translate document title
                if (translations[targetLang] && translations[targetLang]['page_title']) {
                    document.title = translations[targetLang]['page_title'];
                }
                
                // Update root lang attribute
                document.documentElement.lang = targetLang;
            });
        });
    }

});
