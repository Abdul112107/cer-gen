/**
 * Interactive Animation Engine
 * Modern animations and transitions similar to Nuxt.com
 */

class AnimationEngine {
    constructor() {
        this.scrollRevealElements = [];
        this.magneticElements = [];
        this.gsapLoaded = false;
        this.init();
    }

    async init() {
        await this.loadGSAP();
        this.initScrollReveal();
        this.initMagneticButtons();
        this.initParallaxElements();
        this.initAutoAnimate();
        this.setupPageTransitions();
        this.initMouseTracker();
    }

    async loadGSAP() {
        try {
            // GSAP is already loaded via CDN or npm
            if (typeof gsap !== 'undefined') {
                this.gsapLoaded = true;
                
                // Register GSAP plugins
                if (typeof ScrollTrigger !== 'undefined') {
                    gsap.registerPlugin(ScrollTrigger);
                }
                
                console.log('🎨 GSAP Animation Engine loaded successfully');
                return true;
            } else {
                console.warn('GSAP not found, using fallback animations');
                return false;
            }
        } catch (error) {
            console.warn('Error loading GSAP:', error);
            return false;
        }
    }

    initScrollReveal() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    this.revealElement(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // Observe all scroll reveal elements
        document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right').forEach((el) => {
            observer.observe(el);
        });
    }

    revealElement(element) {
        if (this.gsapLoaded) {
            gsap.to(element, {
                opacity: 1,
                y: 0,
                x: 0,
                duration: 0.8,
                ease: "power2.out",
                delay: 0.1
            });
        } else {
            element.classList.add('revealed');
        }
    }

    initMagneticButtons() {
        const magneticButtons = document.querySelectorAll('.magnetic-btn, .btn-modern');
        
        magneticButtons.forEach((button) => {
            let isHovered = false;
            
            button.addEventListener('mouseenter', () => {
                isHovered = true;
                if (this.gsapLoaded) {
                    gsap.to(button, {
                        scale: 1.05,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            });

            button.addEventListener('mouseleave', () => {
                isHovered = false;
                if (this.gsapLoaded) {
                    gsap.to(button, {
                        scale: 1,
                        x: 0,
                        y: 0,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            });

            button.addEventListener('mousemove', (e) => {
                if (!isHovered) return;
                
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                if (this.gsapLoaded) {
                    gsap.to(button, {
                        x: x * 0.1,
                        y: y * 0.1,
                        duration: 0.2,
                        ease: "power2.out"
                    });
                }
            });
        });
    }

    initParallaxElements() {
        if (!this.gsapLoaded) return;

        const parallaxElements = document.querySelectorAll('.parallax-element');
        
        parallaxElements.forEach((element) => {
            const speed = element.dataset.speed || 0.5;
            
            gsap.to(element, {
                yPercent: -50 * speed,
                ease: "none",
                scrollTrigger: {
                    trigger: element,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                }
            });
        });
    }

    initAutoAnimate() {
        // Initialize AutoAnimate for smooth list transitions
        if (typeof autoAnimate !== 'undefined') {
            document.querySelectorAll('[data-auto-animate]').forEach(autoAnimate);
        }
    }

    setupPageTransitions() {
        // Simulate page transitions for SPA-like experience
        const links = document.querySelectorAll('a[href$=".html"]');
        
        links.forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateWithTransition(link.href);
            });
        });
    }

    navigateWithTransition(url) {
        const body = document.body;
        
        if (this.gsapLoaded) {
            const tl = gsap.timeline();
            
            tl.to(body, {
                opacity: 0,
                scale: 0.98,
                filter: 'blur(4px)',
                duration: 0.3,
                ease: "power2.inOut",
                onComplete: () => {
                    window.location.href = url;
                }
            });
        } else {
            body.classList.add('page-transition-leave-to');
            setTimeout(() => {
                window.location.href = url;
            }, 300);
        }
    }

    initMouseTracker() {
        // Create a subtle mouse follower effect
        const cursor = document.createElement('div');
        cursor.className = 'custom-cursor';
        cursor.style.cssText = `
            position: fixed;
            width: 20px;
            height: 20px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(0,197,142,0.3) 0%, transparent 70%);
            pointer-events: none;
            z-index: 9999;
            opacity: 0;
            transition: opacity 0.3s;
            mix-blend-mode: screen;
        `;
        document.body.appendChild(cursor);

        let mouseX = 0, mouseY = 0;
        let cursorX = 0, cursorY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursor.style.opacity = '1';
        });

        document.addEventListener('mouseleave', () => {
            cursor.style.opacity = '0';
        });

        // Smooth cursor following
        const updateCursor = () => {
            cursorX += (mouseX - cursorX) * 0.1;
            cursorY += (mouseY - cursorY) * 0.1;
            
            cursor.style.transform = `translate(${cursorX - 10}px, ${cursorY - 10}px)`;
            requestAnimationFrame(updateCursor);
        };
        updateCursor();
    }

    // Utility methods
    staggerAnimation(elements, delay = 0.1) {
        if (!this.gsapLoaded) {
            elements.forEach((el, index) => {
                el.classList.add('stagger-item');
                el.style.animationDelay = `${index * delay}s`;
            });
            return;
        }

        gsap.fromTo(elements, 
            {
                opacity: 0,
                y: 30
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: delay,
                ease: "power2.out"
            }
        );
    }

    morphButton(button, text, callback) {
        if (!this.gsapLoaded) {
            button.textContent = text;
            if (callback) callback();
            return;
        }

        const tl = gsap.timeline();
        
        tl.to(button, {
            scale: 0.95,
            duration: 0.1
        })
        .to(button, {
            opacity: 0.7,
            duration: 0.2,
            onComplete: () => {
                button.textContent = text;
            }
        })
        .to(button, {
            opacity: 1,
            scale: 1,
            duration: 0.2,
            onComplete: callback
        });
    }

    createRippleEffect(element, event) {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: translate(-50%, -50%);
            pointer-events: none;
            left: ${x}px;
            top: ${y}px;
            width: 0;
            height: 0;
            z-index: 1;
        `;

        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);

        if (this.gsapLoaded) {
            gsap.to(ripple, {
                width: 200,
                height: 200,
                opacity: 0,
                duration: 0.6,
                ease: "power2.out",
                onComplete: () => ripple.remove()
            });
        } else {
            ripple.style.animation = 'ripple-effect 0.6s ease-out forwards';
            setTimeout(() => ripple.remove(), 600);
        }
    }

    addFloatingElements() {
        const floatingElements = [
            { emoji: '✨', delay: 0 },
            { emoji: '🎯', delay: 2 },
            { emoji: '🚀', delay: 4 },
            { emoji: '💡', delay: 6 }
        ];

        floatingElements.forEach((item, index) => {
            const element = document.createElement('div');
            element.textContent = item.emoji;
            element.style.cssText = `
                position: fixed;
                font-size: 2rem;
                pointer-events: none;
                z-index: 1;
                opacity: 0.3;
                top: ${20 + index * 15}%;
                right: ${5 + index * 2}%;
            `;
            element.classList.add('animate-float');
            element.style.animationDelay = `${item.delay}s`;
            
            document.body.appendChild(element);
        });
    }

    // Mobile-friendly drag functionality integration
    initMobileDragSupport() {
        // Check if MobileDrag class is available
        if (typeof MobileDrag === 'undefined') {
            console.warn('MobileDrag class not found. Include mobile-drag.js for drag functionality.');
            return;
        }

        // Initialize mobile drag system with GSAP animations
        this.mobileDrag = new MobileDrag({
            onDragStart: (element, coords) => {
                if (this.gsapLoaded) {
                    gsap.to(element, {
                        scale: 1.05,
                        rotation: 5,
                        zIndex: 10000,
                        duration: 0.2,
                        ease: "power2.out"
                    });
                }
                console.log('🎯 GSAP-enhanced drag started');
            },

            onDragMove: (element, coords) => {
                // Optional: Add subtle parallax effect during drag
                if (this.gsapLoaded) {
                    const mouseX = (coords.x / window.innerWidth - 0.5) * 2;
                    const mouseY = (coords.y / window.innerHeight - 0.5) * 2;
                    
                    // Animate background elements slightly
                    gsap.to('.floating-shape', {
                        x: mouseX * 10,
                        y: mouseY * 10,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            },

            onDragEnd: (element, coords, wasDropped) => {
                if (this.gsapLoaded) {
                    gsap.to(element, {
                        scale: 1,
                        rotation: 0,
                        duration: 0.3,
                        ease: "power2.out"
                    });

                    // Reset background elements
                    gsap.to('.floating-shape', {
                        x: 0,
                        y: 0,
                        duration: 0.5,
                        ease: "power2.out"
                    });
                }

                if (!wasDropped) {
                    // Add bounce animation when drag is cancelled
                    this.bounceElement(element);
                }
            },

            onDrop: (dragElement, dropZone, coords) => {
                // Enhanced drop animation
                if (this.gsapLoaded) {
                    // Success pulse animation
                    const tl = gsap.timeline();
                    
                    tl.to(dropZone, {
                        scale: 1.05,
                        duration: 0.2,
                        ease: "power2.out"
                    })
                    .to(dropZone, {
                        scale: 1,
                        duration: 0.3,
                        ease: "bounce.out"
                    });

                    // Particle effect at drop location
                    this.createDropParticles(coords);
                }
                console.log('✅ GSAP-enhanced drop completed');
            },

            // Enhanced mobile settings
            hapticFeedback: true,
            dragThreshold: 8, // Slightly higher threshold for better mobile experience
            autoScroll: true
        });

        console.log('📱 Mobile drag support initialized with GSAP animations');
    }

    // Create particle effect at drop location
    createDropParticles(coords) {
        if (!this.gsapLoaded) return;

        const particleCount = 8;
        const particles = [];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 6px;
                height: 6px;
                background: #4A9B8E;
                border-radius: 50%;
                pointer-events: none;
                z-index: 10001;
                left: ${coords.x}px;
                top: ${coords.y}px;
            `;
            document.body.appendChild(particle);
            particles.push(particle);

            const angle = (i / particleCount) * Math.PI * 2;
            const distance = 50 + Math.random() * 30;
            const targetX = coords.x + Math.cos(angle) * distance;
            const targetY = coords.y + Math.sin(angle) * distance;

            gsap.to(particle, {
                x: targetX - coords.x,
                y: targetY - coords.y,
                opacity: 0,
                scale: 0,
                duration: 0.8,
                ease: "power2.out",
                delay: i * 0.05,
                onComplete: () => particle.remove()
            });
        }
    }

    // Bounce animation for cancelled drags
    bounceElement(element) {
        if (!this.gsapLoaded) {
            element.style.animation = 'bounce 0.5s ease-out';
            return;
        }

        gsap.timeline()
            .to(element, {
                scale: 0.95,
                duration: 0.1,
                ease: "power2.in"
            })
            .to(element, {
                scale: 1.05,
                duration: 0.2,
                ease: "power2.out"
            })
            .to(element, {
                scale: 1,
                duration: 0.2,
                ease: "bounce.out"
            });
    }

    // Enhanced element setup for draggable items
    makeDraggable(element, options = {}) {
        if (!this.mobileDrag) {
            console.warn('Mobile drag not initialized. Call initMobileDragSupport() first.');
            return;
        }

        // Apply enhanced draggable styling
        element.style.touchAction = 'none';
        element.style.userSelect = 'none';
        element.classList.add('draggable');

        // Add hover animations with GSAP
        if (this.gsapLoaded) {
            element.addEventListener('mouseenter', () => {
                gsap.to(element, {
                    scale: 1.02,
                    y: -2,
                    duration: 0.2,
                    ease: "power2.out"
                });
            });

            element.addEventListener('mouseleave', () => {
                gsap.to(element, {
                    scale: 1,
                    y: 0,
                    duration: 0.2,
                    ease: "power2.out"
                });
            });
        }

        return element;
    }

    // Setup drop zones with enhanced animations
    makeDropZone(element, options = {}) {
        if (!this.mobileDrag) {
            console.warn('Mobile drag not initialized. Call initMobileDragSupport() first.');
            return;
        }

        element.classList.add('drop-zone');
        
        // Add subtle breathing animation to empty drop zones
        if (this.gsapLoaded && element.children.length === 0) {
            gsap.to(element, {
                scale: 1.02,
                duration: 2,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1
            });
        }

        return element;
    }

    // Loading animation
    showLoadingAnimation(container) {
        const loader = document.createElement('div');
        loader.className = 'modern-loader';
        loader.innerHTML = `
            <div class="loader-ring"></div>
            <div class="loader-text">Loading<span class="animate-dots"></span></div>
        `;
        
        loader.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1rem;
            padding: 2rem;
        `;

        const style = document.createElement('style');
        style.textContent = `
            .loader-ring {
                width: 40px;
                height: 40px;
                border: 3px solid rgba(0, 197, 142, 0.2);
                border-top: 3px solid #00c58e;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            .loader-text {
                color: #666;
                font-weight: 500;
            }
        `;
        document.head.appendChild(style);
        
        container.appendChild(loader);
        return loader;
    }

    hideLoadingAnimation(loader) {
        if (this.gsapLoaded) {
            gsap.to(loader, {
                opacity: 0,
                scale: 0.8,
                duration: 0.3,
                onComplete: () => loader.remove()
            });
        } else {
            loader.style.transition = 'opacity 0.3s, transform 0.3s';
            loader.style.opacity = '0';
            loader.style.transform = 'scale(0.8)';
            setTimeout(() => loader.remove(), 300);
        }
    }
}

// Initialize the animation engine when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for GSAP to load if using CDN
    setTimeout(() => {
        window.animationEngine = new AnimationEngine();
        
        // Initialize mobile drag support if available
        if (window.animationEngine && typeof MobileDrag !== 'undefined') {
            window.animationEngine.initMobileDragSupport();
        }
    }, 100);
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationEngine;
}
