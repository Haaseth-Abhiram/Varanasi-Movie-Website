// ====================================
// CONFIGURATION
// ====================================
const RELEASE_DATE = new Date('2027-08-12T00:00:00+05:30'); // IST timezone
const YOUTUBE_TRAILER_ID = 'jDGETw3YAHc'; // YouTube video ID
const BACKGROUND_VIDEO_START_TIME = 150; // 2:30 in seconds

const MASTER_4K_VP9_URL = "https://github.com/Haaseth-Abhiram/Varanasi-Movie-Website/releases/download/v1.1.0/experience-4k-vp9.mp4";
const MASTER_4K_H264_URL = "https://github.com/Haaseth-Abhiram/Varanasi-Movie-Website/releases/download/v1.1.0/experience-4k-h264.mp4";
const LOCAL_4K_URL = "assets/experience-4k.mp4";
const LOCAL_1080P_URL = "assets/experience-1080p.mp4";
const LOCAL_720P_URL = "assets/experience-720p.mp4";
const LOCAL_480P_URL = "assets/experience-480p.mp4";

function isMobileDevice() {
    return window.innerWidth <= 768 ||
        (window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches) ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function supportsVP9Video(videoEl) {
    if (!videoEl || typeof videoEl.canPlayType !== 'function') return false;
    return videoEl.canPlayType('video/mp4; codecs="vp09.00.50.08, mp4a.40.2"') === 'probably' ||
           videoEl.canPlayType('video/mp4; codecs="vp09.00.40.08, mp4a.40.2"') === 'probably';
}

function lockLandscapeOrientation() {
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
        return screen.orientation.lock('landscape').then(() => true).catch(() =>
            screen.orientation.lock('landscape-primary').then(() => true).catch(() => false)
        );
    }
    return Promise.resolve(false);
}

function unlockOrientation() {
    if (screen.orientation && typeof screen.orientation.unlock === 'function') {
        try {
            screen.orientation.unlock();
        } catch (_) {}
    }
}

// ====================================
// HERO VIDEO & AUDIO BACKGROUND
// ====================================
let isUnmuted = false;
let hasStartedAudio = false;
let heroVideoEnded = false;

function pauseHeroMedia() {
    const heroAudio = document.getElementById('hero-audio-player');
    if (heroAudio && !heroAudio.paused) {
        heroAudio.pause();
    }
}

function resumeHeroMedia() {
    // Never resume hero audio if trailer modal is active or experience video is playing unmuted
    const modal = document.getElementById('trailer-modal');
    if (modal && modal.classList.contains('active')) return;

    const scopeVideo = document.getElementById('scope-video-player');
    if (scopeVideo && !scopeVideo.paused && !scopeVideo.muted) return;

    const videoPlayer = document.getElementById('hero-video-player');
    const heroAudio = document.getElementById('hero-audio-player');

    // Only resume video if it hasn't ended and user is near top
    if (!heroVideoEnded && videoPlayer && videoPlayer.paused && window.pageYOffset < 600) {
        videoPlayer.play().catch(() => {});
    }

    // Audio continues playing its single playthrough throughout the site until it ends naturally
    if (isUnmuted && heroAudio && heroAudio.paused && !heroAudio.ended) {
        heroAudio.play().catch(() => {});
    }
}

function pauseScopeVideo() {
    const scopeVideo = document.getElementById('scope-video-player');
    const playOverlay = document.getElementById('scope-center-play');
    const playIcon = document.getElementById('scope-play-icon');
    if (scopeVideo && !scopeVideo.paused) {
        scopeVideo.pause();
        if (playOverlay) playOverlay.classList.remove('hidden');
        if (playIcon) playIcon.textContent = '▶';
    }
}

function showBackgroundImage() {
    heroVideoEnded = true;
    const videoContainer = document.getElementById('hero-video-container');
    const bgImage = document.getElementById('hero-bg-image');
    const videoPlayer = document.getElementById('hero-video-player');
    
    if (videoPlayer && !videoPlayer.paused) {
        videoPlayer.pause();
    }
    
    if (videoContainer && bgImage) {
        videoContainer.classList.remove('playing');
        bgImage.classList.remove('hidden');
    }
    
    const hint = document.getElementById('unmute-hint');
    if (hint) {
        hint.classList.add('hidden');
        setTimeout(() => hint.remove(), 500);
    }
}

function startHeroAudioOnce(audioPlayer, videoPlayer) {
    if (hasStartedAudio) return;
    hasStartedAudio = true;
    isUnmuted = true;

    const modal = document.getElementById('trailer-modal');
    if (modal && modal.classList.contains('active')) return;

    const scopeVideo = document.getElementById('scope-video-player');
    if (scopeVideo && !scopeVideo.paused && !scopeVideo.muted) return;

    if (audioPlayer && !heroVideoEnded) {
        audioPlayer.loop = false; // Plays once
        // Sync audio position to video playback if video is actively playing
        if (videoPlayer && !videoPlayer.paused && videoPlayer.currentTime > 0) {
            audioPlayer.currentTime = videoPlayer.currentTime;
        }
        audioPlayer.volume = 0.6;
        audioPlayer.play().catch(err => {
            console.log('Audio playback notice:', err);
        });
    }

    if (videoPlayer && videoPlayer.paused && !heroVideoEnded && window.pageYOffset < 600) {
        videoPlayer.muted = true;
        videoPlayer.play().catch(() => {});
    }

    // Dismiss hint
    const hint = document.getElementById('unmute-hint');
    if (hint) {
        hint.classList.add('hidden');
        setTimeout(() => hint.remove(), 500);
    }
}

function initHeroVideo() {
    const videoContainer = document.getElementById('hero-video-container');
    const bgImage = document.getElementById('hero-bg-image');
    const videoPlayer = document.getElementById('hero-video-player');
    const audioPlayer = document.getElementById('hero-audio-player');
    
    if (!videoPlayer || !videoContainer || !bgImage) return;
    
    // Play ONCE (do not loop)
    videoPlayer.loop = false;
    videoPlayer.defaultMuted = true;
    videoPlayer.muted = true;
    videoPlayer.playsInline = true;
    videoPlayer.setAttribute('playsinline', '');
    videoPlayer.setAttribute('webkit-playsinline', '');

    if (audioPlayer) {
        audioPlayer.loop = false;
        audioPlayer.addEventListener('ended', () => {
            console.log('Hero audio completed single playthrough.');
        });
    }

    videoContainer.classList.add('playing');
    bgImage.classList.add('hidden');

    function tryPlayHeroVideo() {
        if (heroVideoEnded || window.pageYOffset >= 600 || !videoPlayer.paused) return;
        videoPlayer.muted = true;
        const playPromise = videoPlayer.play();
        if (playPromise !== undefined) {
            playPromise.catch((err) => {
                console.log('Video autoplay deferred:', err);
            });
        }
    }

    tryPlayHeroVideo();

    videoPlayer.addEventListener('canplay', tryPlayHeroVideo, { once: true });
    videoPlayer.addEventListener('error', () => {
        console.warn('Hero background video failed to load, showing background image.');
        showBackgroundImage();
    });

    // Retry muted autoplay after loading screen fades or on first mobile touch/scroll
    setTimeout(tryPlayHeroVideo, 2100);
    window.addEventListener('touchstart', tryPlayHeroVideo, { passive: true, once: true });
    window.addEventListener('pointerdown', tryPlayHeroVideo, { passive: true, once: true });
    window.addEventListener('scroll', () => {
        if (window.pageYOffset < 600) {
            tryPlayHeroVideo();
        }
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            tryPlayHeroVideo();
        }
    });

    // When the video ends, smoothly transition to the photo (image 1.jpg)
    videoPlayer.addEventListener('ended', () => {
        showBackgroundImage();
    });

    videoPlayer.addEventListener('timeupdate', () => {
        if (!heroVideoEnded && videoPlayer.duration && videoPlayer.currentTime >= videoPlayer.duration - 0.3) {
            showBackgroundImage();
        }
    });

    // Add scroll triggers to start audio on scroll
    setupScrollAudioTrigger(audioPlayer, videoPlayer);
    
    // Show unmute hint indicating scroll to play
    showUnmuteHint(() => {
        startHeroAudioOnce(audioPlayer, videoPlayer);
    });
}

function setupScrollAudioTrigger(audioPlayer, videoPlayer) {
    const trigger = () => {
        if (!hasStartedAudio && !heroVideoEnded) {
            startHeroAudioOnce(audioPlayer, videoPlayer);
        }
    };

    // Primary trigger: Play when user scrolls
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 5) {
            trigger();
        }
    }, { passive: true });

    // Wheel and touch triggers
    window.addEventListener('wheel', trigger, { passive: true, once: true });
    window.addEventListener('touchmove', trigger, { passive: true, once: true });

    // Click trigger fallback
    document.addEventListener('click', (e) => {
        if (e && e.target) {
            if (e.target.closest('#trailer-modal') ||
                e.target.closest('#trailer-btn') ||
                e.target.closest('.nav-watch-btn') ||
                e.target.closest('#scope-screen-container') ||
                e.target.closest('.scope-controls-bar') ||
                e.target.closest('.formats-selector') ||
                e.target.closest('#scope-center-play')) {
                return;
            }
        }
        trigger();
    });
}

function showUnmuteHint(onHintClick) {
    if (document.getElementById('unmute-hint')) return;
    
    const hint = document.createElement('div');
    hint.id = 'unmute-hint';
    hint.className = 'unmute-hint';
    hint.innerHTML = '<span class="unmute-icon">🔊</span> Scroll to play sound';
    if (onHintClick) {
        hint.addEventListener('click', onHintClick);
    }
    document.body.appendChild(hint);
    
    setTimeout(() => hint.classList.add('visible'), 500);
}


// ====================================
// COUNTDOWN TIMER WITH SMOOTH ANIMATIONS
// ====================================
let previousValues = { days: null, hours: null, minutes: null, seconds: null };

function animateValue(element, newValue) {
    if (!element) return;
    
    const currentValue = element.textContent;
    if (currentValue !== newValue) {
        element.style.transform = 'translateY(-10px)';
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.textContent = newValue;
            element.style.transform = 'translateY(10px)';
            
            requestAnimationFrame(() => {
                element.style.transform = 'translateY(0)';
                element.style.opacity = '1';
            });
        }, 150);
    }
}

function updateCountdown() {
    const now = new Date();
    const timeRemaining = RELEASE_DATE - now;

    // Check if release date has passed
    if (timeRemaining <= 0) {
        showNowPlaying();
        return;
    }

    // Calculate time units
    const days = String(Math.floor(timeRemaining / (1000 * 60 * 60 * 24))).padStart(3, '0');
    const hours = String(Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
    const minutes = String(Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
    const seconds = String(Math.floor((timeRemaining % (1000 * 60)) / 1000)).padStart(2, '0');

    // Animate only changed values
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (previousValues.days !== days) animateValue(daysEl, days);
    if (previousValues.hours !== hours) animateValue(hoursEl, hours);
    if (previousValues.minutes !== minutes) animateValue(minutesEl, minutes);
    if (previousValues.seconds !== seconds) animateValue(secondsEl, seconds);

    previousValues = { days, hours, minutes, seconds };
}

// ====================================
// NOW PLAYING STATE
// ====================================
function showNowPlaying() {
    const countdownContainer = document.getElementById('countdown-container');
    const nowPlaying = document.getElementById('now-playing');
    const heroActions = document.querySelector('.hero-actions');
    
    if (countdownContainer && nowPlaying && heroActions) {
        countdownContainer.style.display = 'none';
        heroActions.style.display = 'none';
        nowPlaying.style.display = 'block';
    }
}

// ====================================
// TRAILER MODAL
// ====================================
function initTrailerModal() {
    const trailerBtn = document.getElementById('trailer-btn');
    const navWatchBtn = document.querySelector('.nav-watch-btn');
    const modal = document.getElementById('trailer-modal');
    const closeBtn = document.getElementById('close-modal');
    const modalOverlay = modal ? modal.querySelector('.modal-overlay') : null;
    const modalVideo = document.getElementById('trailer-video-player');

    if (!modal) return;

    if (modalVideo) {
        modalVideo.playsInline = true;
        modalVideo.setAttribute('playsinline', '');
        modalVideo.setAttribute('webkit-playsinline', '');

        const optimalTrailerSrc = isMobileDevice()
            ? LOCAL_1080P_URL
            : (supportsVP9Video(modalVideo) ? MASTER_4K_VP9_URL : MASTER_4K_H264_URL);

        const fallbackModalSource = () => {
            const cur = modalVideo.currentSrc || modalVideo.src || '';
            if (cur.includes('experience-4k-vp9.mp4')) {
                console.warn('Trailer 4K VP9 unavailable, switching to 4K H.264');
                modalVideo.src = MASTER_4K_H264_URL;
                modalVideo.load();
                modalVideo.play().catch(() => {});
            } else if (cur.includes('experience-4k-h264.mp4')) {
                console.warn('Trailer remote 4K unavailable, falling back to local 4K');
                modalVideo.src = isMobileDevice() ? LOCAL_1080P_URL : LOCAL_4K_URL;
                modalVideo.load();
                modalVideo.play().catch(() => {});
            } else if (cur.includes('experience-4k.mp4')) {
                console.warn('Trailer local 4K unavailable, falling back to 1080p');
                modalVideo.src = LOCAL_1080P_URL;
                modalVideo.load();
                modalVideo.play().catch(() => {});
            } else if (!cur.includes('experience-720p.mp4')) {
                console.warn('Trailer 1080p failed, falling back to 720p:', cur);
                modalVideo.src = LOCAL_720P_URL;
                modalVideo.load();
                modalVideo.play().catch(() => {});
            }
        };

        modalVideo.addEventListener('error', fallbackModalSource);
        modalVideo.addEventListener('loadeddata', () => {
            if (modalVideo.videoWidth === 0) {
                fallbackModalSource();
            }
        });

        const handleTrailerFullscreenChange = () => {
            const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
            if (fsEl === modalVideo && isMobileDevice()) {
                lockLandscapeOrientation();
            } else if (!fsEl && isMobileDevice()) {
                unlockOrientation();
            }
        };
        document.addEventListener('fullscreenchange', handleTrailerFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleTrailerFullscreenChange);

        modalVideo.src = optimalTrailerSrc;
    }

    // Open modal function
    function openModal(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Pause hero background audio and experience video immediately
        pauseHeroMedia();
        pauseScopeVideo();

        // Remove unmute hint
        const hint = document.getElementById('unmute-hint');
        if (hint) {
            hint.classList.add('hidden');
            setTimeout(() => hint.remove(), 500);
        }

        if (modalVideo) {
            modalVideo.muted = false;
            modalVideo.currentTime = 0;
            const playPromise = modalVideo.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    modalVideo.muted = true;
                    modalVideo.play().catch(err => console.log('Modal playback:', err));
                });
            }
        }
    }

    // Close modal function
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';

        if (modalVideo) {
            modalVideo.pause();
        }

        // Resume hero if scrolled up near hero
        if (window.pageYOffset < 600) {
            resumeHeroMedia();
        }
    }

    // Event listeners
    if (trailerBtn) trailerBtn.addEventListener('click', openModal);
    if (navWatchBtn) navWatchBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

// ====================================
// REMINDER FUNCTIONALITY
// ====================================
function initReminder() {
    const reminderBtn = document.getElementById('reminder-btn');
    
    reminderBtn.addEventListener('click', () => {
        // Create calendar event data
        const title = 'VARANASI - Movie Release';
        const details = 'VARANASI releases in theaters worldwide!';
        const location = 'Theaters Worldwide';
        const startDate = '20270812T000000';
        const endDate = '20270812T235959';
        
        // Generate Google Calendar URL
        const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}&dates=${startDate}/${endDate}`;
        
        // Open in new window
        window.open(googleCalendarUrl, '_blank');
    });
}

// ====================================
// SMOOTH SCROLL
// ====================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ====================================
// SCROLL ANIMATIONS
// ====================================
function initScrollAnimations() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
        return;
    }

    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    // Observe story cards
    const storyCards = document.querySelectorAll('.story-card');
    storyCards.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px)';
        el.style.transition = `opacity 0.8s ease-out ${index * 0.15}s, transform 0.8s ease-out ${index * 0.15}s`;
        observer.observe(el);
    });
    
    // Observe crew items with staggered animation
    const crewItems = document.querySelectorAll('.crew-item');
    crewItems.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.6s ease-out ${(index % 4) * 0.1}s, transform 0.6s ease-out ${(index % 4) * 0.1}s`;
        observer.observe(el);
    });
    
    // Observe section headings
    const headings = document.querySelectorAll('.section-heading, .crew-category');
    headings.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });
    
    // Fade scroll indicator on scroll
    window.addEventListener('scroll', () => {
        const scrollIndicator = document.querySelector('.scroll-indicator');
        if (scrollIndicator) {
            const opacity = Math.max(0, 1 - window.pageYOffset / 500);
            scrollIndicator.style.opacity = opacity;
        }
    });
}

// ====================================
// PARALLAX EFFECT FOR HERO
// ====================================
function initParallax() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;
    
    const heroBackground = document.querySelector('.hero-background');
    const heroContent = document.querySelector('.hero-content');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroHeight = window.innerHeight;
        
        if (scrolled < heroHeight) {
            if (heroBackground) {
                heroBackground.style.transform = `translateY(${scrolled * 0.4}px)`;
            }
            if (heroContent) {
                heroContent.style.opacity = 1 - (scrolled / heroHeight) * 1.2;
            }
        }
    });
}

// ====================================
// LOADING SCREEN WITH PARTICLES
// ====================================
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loading-screen');
    const particleContainer = document.getElementById('particles');
    
    if (!loadingScreen) return;
    
    document.body.classList.add('loading');
    
    // Create floating particles
    if (particleContainer) {
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 3 + 's';
            particle.style.animationDuration = (2 + Math.random() * 2) + 's';
            particleContainer.appendChild(particle);
        }
    }
    
    // Use requestAnimationFrame for smoother transition
    requestAnimationFrame(() => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            document.body.classList.remove('loading');
            document.body.style.overflow = ''; // Ensure overflow is reset
            
            setTimeout(() => {
                if (loadingScreen && loadingScreen.parentNode) {
                    loadingScreen.remove();
                }
            }, 600);
        }, 2000);
    });
}

// ====================================
// CURSOR GLOW EFFECT
// ====================================
function initCursorGlow() {
    const cursorGlow = document.getElementById('cursor-glow');
    if (!cursorGlow) return;
    
    // Check if device supports hover
    if (window.matchMedia('(hover: none)').matches) return;
    
    let mouseX = 0, mouseY = 0;
    let glowX = 0, glowY = 0;
    
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorGlow.classList.add('active');
    });
    
    document.addEventListener('mouseleave', () => {
        cursorGlow.classList.remove('active');
    });
    
    // Smooth follow animation
    function animateGlow() {
        glowX += (mouseX - glowX) * 0.1;
        glowY += (mouseY - glowY) * 0.1;
        
        cursorGlow.style.left = glowX + 'px';
        cursorGlow.style.top = glowY + 'px';
        
        requestAnimationFrame(animateGlow);
    }
    animateGlow();
}

// ====================================
// SCROLL PROGRESS BAR
// ====================================
function initScrollProgress() {
    const progressBar = document.querySelector('.scroll-progress-bar');
    
    window.addEventListener('scroll', () => {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (window.pageYOffset / windowHeight) * 100;
        progressBar.style.width = scrolled + '%';
    });
}

// ====================================
// BACK TO TOP BUTTON
// ====================================
function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });
    
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ====================================
// MOBILE NOTICE
// ====================================
function initMobileNotice() {
    const notice = document.getElementById('mobile-notice');
    const closeBtn = notice?.querySelector('.mobile-notice-close');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            notice.style.display = 'none';
            // Adjust nav position
            const nav = document.querySelector('.nav');
            if (nav) nav.style.top = '0';
        });
    }
}

// ====================================
// KEYBOARD SHORTCUTS
// ====================================
function initKeyboardShortcuts() {
    const modal = document.getElementById('trailer-modal');
    
    document.addEventListener('keydown', (e) => {
        // Space or Enter to open trailer (when not in modal)
        if ((e.key === ' ' || e.key === 'Enter') && !modal.classList.contains('active')) {
            const trailerBtn = document.getElementById('trailer-btn');
            if (trailerBtn && !trailerBtn.hasAttribute('disabled')) {
                e.preventDefault();
                trailerBtn.click();
            }
        }
    });
}

// ====================================
// CINEMA SCOPES & FORMATS VIEWER
// ====================================
function initCinemaScopes() {
    const screenContainer = document.getElementById('scope-screen-container');
    const videoEl = document.getElementById('scope-video-player');
    const badgeEl = document.getElementById('scope-format-badge');
    const descText = document.getElementById('scope-desc-text');
    const playOverlay = document.getElementById('scope-center-play');
    const playBtn = document.getElementById('scope-play-btn');
    const playIcon = document.getElementById('scope-play-icon');
    const muteBtn = document.getElementById('scope-mute-btn');
    const volumeIcon = document.getElementById('scope-volume-icon');
    const currentTimeEl = document.getElementById('scope-current-time');
    const durationEl = document.getElementById('scope-duration');
    const seekRail = document.getElementById('scope-seek-bar');
    const seekProgress = document.getElementById('scope-seek-progress');
    const fullscreenBtn = document.getElementById('scope-fullscreen-btn');
    const formatButtons = document.querySelectorAll('.format-btn');

    if (!screenContainer || !videoEl) return;

    const FORMATS = {
        "1.43": {
            ratio: 1.43,
            badge: "1.43:1 • IMAX",
            desc: "Babu in 1.43:1 ratio — tallest IMAX ratio. The complete frame. Rajamouli shot Varanasi taller than any Indian film before it — so the ghats reach the sky and the river swallows the earth. This is the image as he intended it. Nothing cropped. Nothing lost."
        },
        "1.90": {
            ratio: 1.90,
            badge: "1.90:1 • IMAX DIGITAL",
            desc: "The IMAX digital experience — wider than the eye expects, still taller than convention allows. The scale of this Magnus Opus fills the screen from edge to edge. Most of the world will see Varanasi this way."
        },
        "2.20": {
            ratio: 2.20,
            badge: "2.20:1 • 70MM",
            desc: "The format of Lawrence of Arabia. Of Spartacus. Rajamouli always said Indian cinema deserved that legacy. In 70mm, Varanasi earns its place among the epics of cinema history."
        },
        "1.85": {
            ratio: 1.85,
            badge: "1.85:1 • FLAT",
            desc: "The standard widescreen ratio — familiar, intimate by comparison. Even constrained to this frame, Varanasi refuses to feel small. Some films are simply too large for any box."
        },
        "2.39": {
            ratio: 2.39,
            badge: "2.39:1 • SCOPE",
            desc: "Ultra-wide anamorphic. The horizon stretches until Varanasi feels like the entire world — and somehow, still not wide enough to contain it."
        }
    };

    let currentFormatId = "1.43";

    function updateDimensions() {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl === screenContainer) {
            screenContainer.style.width = `${window.innerWidth}px`;
            screenContainer.style.height = `${window.innerHeight}px`;
            return;
        }

        if (screenContainer.classList.contains('mobile-fs-landscape') ||
            screenContainer.classList.contains('mobile-fs-flat')) {
            if (window.innerHeight > window.innerWidth) {
                screenContainer.classList.add('mobile-fs-landscape');
                screenContainer.classList.remove('mobile-fs-flat');
                screenContainer.style.width = `${window.innerHeight}px`;
                screenContainer.style.height = `${window.innerWidth}px`;
            } else {
                screenContainer.classList.remove('mobile-fs-landscape');
                screenContainer.classList.add('mobile-fs-flat');
                screenContainer.style.width = `${window.innerWidth}px`;
                screenContainer.style.height = `${window.innerHeight}px`;
            }
            return;
        }

        const format = FORMATS[currentFormatId] || FORMATS["1.43"];
        const ratio = format.ratio;

        const availableH = Math.max(340, window.innerHeight - 180);
        const maxW = Math.min(window.innerWidth * 0.95, 1360, 1.43 * availableH);
        const targetW = Math.round(maxW);
        const targetH = Math.round(targetW / ratio);

        screenContainer.style.width = `${targetW}px`;
        screenContainer.style.height = `${targetH}px`;
    }

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('orientationchange', () => {
        setTimeout(updateDimensions, 120);
    });

    // Format selector buttons
    formatButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.getAttribute('data-id');
            if (!id || !FORMATS[id]) return;

            formatButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            currentFormatId = id;
            const data = FORMATS[id];

            updateDimensions();

            // Trigger visual pulse animation
            screenContainer.classList.add('ratio-switching');
            setTimeout(() => screenContainer.classList.remove('ratio-switching'), 500);

            if (badgeEl) badgeEl.textContent = data.badge;

            if (descText) {
                descText.style.opacity = '0';
                setTimeout(() => {
                    descText.textContent = data.desc;
                    descText.style.opacity = '1';
                }, 180);
            }
        });
    });

    // Multi-Resolution Video Setup (Mobile-safe H.264 default on phones + Pristine 4K Dual-Codec Master on Desktop)
    const mobileViewport = isMobileDevice();
    const canPlayVP9 = supportsVP9Video(videoEl);
    const RESOLUTION_SOURCES = {
        2160: canPlayVP9 ? MASTER_4K_VP9_URL : MASTER_4K_H264_URL,
        1080: LOCAL_1080P_URL,
        720: LOCAL_720P_URL,
        480: LOCAL_480P_URL
    };

    const settingsWrapper = document.getElementById('scope-settings-wrapper');
    const settingsBtn = document.getElementById('scope-settings-btn');
    const resLabel = document.getElementById('scope-res-label');
    const qualityOptions = document.querySelectorAll('.scope-quality-option');

    let activeResolution = mobileViewport ? 1080 : 2160;
    let currentLoadedSrc = RESOLUTION_SOURCES[activeResolution];
    const qualityToast = document.getElementById('scope-quality-toast');
    let toastTimer = null;

    if (resLabel) {
        resLabel.textContent = activeResolution === 2160 ? '4K' : '1080p';
    }
    qualityOptions.forEach(opt => {
        const optQ = parseInt(opt.getAttribute('data-quality'), 10);
        if (optQ === activeResolution) {
            opt.classList.add('active');
        } else {
            opt.classList.remove('active');
        }
    });

    function showQualityToast(text) {
        if (!qualityToast) return;
        qualityToast.textContent = text;
        qualityToast.classList.add('show');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            qualityToast.classList.remove('show');
        }, 1600);
    }

    function startVideoPlayback() {
        videoEl.defaultMuted = true;
        videoEl.muted = true;
        videoEl.playsInline = true;
        videoEl.setAttribute('playsinline', '');
        videoEl.setAttribute('webkit-playsinline', '');
        if (volumeIcon) volumeIcon.textContent = '🔇';
        const playPromise = videoEl.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                if (playOverlay) playOverlay.classList.add('hidden');
                if (playIcon) playIcon.textContent = '❚❚';
            }).catch(() => {
                if (playOverlay) playOverlay.classList.remove('hidden');
                if (playIcon) playIcon.textContent = '▶';
            });
        }
    }

    // Resilient multi-tier fallback (handles both network errors and unsupported codec black screens):
    // 1. Remote 4K VP9 -> Remote 4K H.264
    // 2. Remote 4K H.264 -> Local 4K H.264 (desktop) or 1080p H.264 (mobile)
    // 3. Local 4K H.264 -> 1080p H.264 -> 720p H.264
    function fallbackScopeSource() {
        const cur = videoEl.currentSrc || videoEl.src || '';
        console.warn('Cinema scope video fallback triggered for source:', cur);
        if (cur.includes('experience-4k-vp9.mp4')) {
            currentLoadedSrc = MASTER_4K_H264_URL;
            videoEl.src = MASTER_4K_H264_URL;
            videoEl.load();
            startVideoPlayback();
            if (resLabel) resLabel.textContent = '4K';
        } else if (cur.includes('experience-4k-h264.mp4')) {
            const nextSrc = mobileViewport ? LOCAL_1080P_URL : LOCAL_4K_URL;
            currentLoadedSrc = nextSrc;
            videoEl.src = nextSrc;
            videoEl.load();
            startVideoPlayback();
            if (resLabel) resLabel.textContent = mobileViewport ? '1080p' : '4K';
        } else if (cur.includes('experience-4k.mp4')) {
            currentLoadedSrc = LOCAL_1080P_URL;
            videoEl.src = LOCAL_1080P_URL;
            videoEl.load();
            startVideoPlayback();
            if (resLabel) resLabel.textContent = '1080p';
        } else if (!cur.includes('experience-720p.mp4')) {
            currentLoadedSrc = LOCAL_720P_URL;
            videoEl.src = LOCAL_720P_URL;
            videoEl.load();
            startVideoPlayback();
            if (resLabel) resLabel.textContent = '720p';
        }
    }

    videoEl.addEventListener('error', fallbackScopeSource);
    videoEl.addEventListener('loadeddata', () => {
        if (videoEl.videoWidth === 0) {
            fallbackScopeSource();
        }
    });

    // Set initial video source immediately
    videoEl.src = currentLoadedSrc;
    videoEl.load();
    startVideoPlayback();

    // Retry muted playback when Cinema Scopes section scrolls into view on mobile
    if ('IntersectionObserver' in window) {
        const scopeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && videoEl.paused && window.pageYOffset >= 350) {
                    startVideoPlayback();
                }
            });
        }, { threshold: 0.25 });
        scopeObserver.observe(screenContainer);
    }

    // Playback Controls
    function togglePlay(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (videoEl.paused) {
            pauseHeroMedia();
            videoEl.muted = false;
            const p = videoEl.play();
            if (p !== undefined) {
                p.then(() => {
                    if (playOverlay) playOverlay.classList.add('hidden');
                    if (playIcon) playIcon.textContent = '❚❚';
                    if (volumeIcon) volumeIcon.textContent = '🔊';
                }).catch(() => {
                    videoEl.muted = true;
                    videoEl.play().catch(() => {});
                    if (playOverlay) playOverlay.classList.add('hidden');
                    if (playIcon) playIcon.textContent = '❚❚';
                    if (volumeIcon) volumeIcon.textContent = '🔇';
                });
            }
        } else {
            videoEl.pause();
            if (playOverlay) playOverlay.classList.remove('hidden');
            if (playIcon) playIcon.textContent = '▶';
        }
    }

    if (playOverlay) playOverlay.addEventListener('click', togglePlay);
    if (playBtn) playBtn.addEventListener('click', togglePlay);
    screenContainer.addEventListener('click', (e) => {
        if (e.target.closest('.scope-controls-bar') || e.target.closest('#scope-center-play')) return;
        togglePlay(e);
    });

    videoEl.addEventListener('play', () => {
        if (!videoEl.muted) {
            pauseHeroMedia();
        }
        if (playOverlay) playOverlay.classList.add('hidden');
        if (playIcon) playIcon.textContent = '❚❚';
    });

    videoEl.addEventListener('pause', () => {
        if (playOverlay) playOverlay.classList.remove('hidden');
        if (playIcon) playIcon.textContent = '▶';
        resumeHeroMedia();
    });

    videoEl.addEventListener('ended', () => {
        if (playOverlay) playOverlay.classList.remove('hidden');
        if (playIcon) playIcon.textContent = '▶';
        resumeHeroMedia();
    });

    // Auto coordination on scroll
    window.addEventListener('scroll', () => {
        // If the cinema scope video is playing with sound, keep hero audio paused
        if (videoEl && !videoEl.paused && !videoEl.muted) {
            pauseHeroMedia();
        }
        // When scrolled back near top, pause experience video if it was running
        if (window.pageYOffset < 350) {
            if (videoEl && !videoEl.paused) {
                videoEl.pause();
                if (playOverlay) playOverlay.classList.remove('hidden');
                if (playIcon) playIcon.textContent = '▶';
            }
        }
    }, { passive: true });

    // Mute / Unmute
    if (muteBtn) {
        muteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            videoEl.muted = !videoEl.muted;
            if (volumeIcon) {
                volumeIcon.textContent = videoEl.muted ? '🔇' : '🔊';
            }
        });
    }

    // Time & Progress formatting
    function formatTime(sec) {
        if (isNaN(sec) || !isFinite(sec)) return "0:00";
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    videoEl.addEventListener('timeupdate', () => {
        if (currentTimeEl) currentTimeEl.textContent = formatTime(videoEl.currentTime);
        if (durationEl && videoEl.duration) durationEl.textContent = formatTime(videoEl.duration);
        if (seekProgress && videoEl.duration) {
            const pct = (videoEl.currentTime / videoEl.duration) * 100;
            seekProgress.style.width = `${pct}%`;
        }
    });

    videoEl.addEventListener('loadedmetadata', () => {
        if (durationEl) durationEl.textContent = formatTime(videoEl.duration);
    });

    // Seek bar scrubbing (handles normal + 90deg mobile landscape rotation)
    if (seekRail) {
        seekRail.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!videoEl.duration) return;
            const rect = seekRail.getBoundingClientRect();
            let pct;
            if (screenContainer.classList.contains('mobile-fs-landscape')) {
                pct = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
            } else {
                pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            }
            videoEl.currentTime = pct * videoEl.duration;
        });
    }

    // Quality & Resolution Settings
    if (settingsBtn && settingsWrapper) {
        settingsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsWrapper.classList.toggle('open');
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (settingsWrapper && !settingsWrapper.contains(e.target)) {
                settingsWrapper.classList.remove('open');
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && settingsWrapper.classList.contains('open')) {
                settingsWrapper.classList.remove('open');
            }
        });
    }

    function switchQuality(q) {
        activeResolution = q;

        // 1. Update UI checkmarks
        qualityOptions.forEach(opt => {
            const optQ = parseInt(opt.getAttribute('data-quality'), 10);
            if (optQ === q) {
                opt.classList.add('active');
            } else {
                opt.classList.remove('active');
            }
        });

        // 2. Update resolution badge & toast feedback
        let badgeText = '4K';
        let toastText = '4K UHD • 3840×2160';
        if (q === 2160) {
            badgeText = '4K';
            toastText = '4K UHD • 3840×2160';
        } else if (q === 1080) {
            badgeText = '1080p';
            toastText = 'Full HD • 1920×1080';
        } else if (q === 720) {
            badgeText = '720p';
            toastText = 'HD • 1280×720';
        } else if (q === 480) {
            badgeText = '480p';
            toastText = 'SD • 854×480';
        } else {
            badgeText = 'Auto';
            toastText = 'Auto Quality (Adaptive)';
        }
        if (resLabel) resLabel.textContent = badgeText;
        showQualityToast(toastText);

        // 3. Native high-definition source switching with seamless timestamp preservation
        let targetSrc = RESOLUTION_SOURCES[q];
        if (q === -1 || !targetSrc) {
            if (isMobileDevice()) {
                targetSrc = RESOLUTION_SOURCES[1080];
            } else {
                targetSrc = (window.innerWidth >= 1920 || window.devicePixelRatio >= 1.5)
                    ? RESOLUTION_SOURCES[2160]
                    : RESOLUTION_SOURCES[1080];
            }
        }

        if (targetSrc) {
            const curTime = videoEl.currentTime || 0;
            const wasPlaying = !videoEl.paused;
            const isMuted = videoEl.muted;

            if (currentLoadedSrc !== targetSrc) {
                currentLoadedSrc = targetSrc;
                videoEl.src = targetSrc;
                videoEl.currentTime = curTime;
                videoEl.muted = isMuted;

                videoEl.addEventListener('loadedmetadata', function onMeta() {
                    videoEl.currentTime = curTime;
                    videoEl.removeEventListener('loadedmetadata', onMeta);
                }, { once: true });

                if (wasPlaying) {
                    const playPromise = videoEl.play();
                    if (playPromise !== undefined) {
                        playPromise.catch(e => console.log('Resume error:', e));
                    }
                }
            }
        }
    }

    qualityOptions.forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const q = parseInt(opt.getAttribute('data-quality'), 10);
            switchQuality(q);
            if (settingsWrapper) {
                settingsWrapper.classList.remove('open');
            }
        });
    });

    // Fullscreen toggle (forces landscape on mobile via Orientation API or CSS landscape fallback)
    function enterMobilePseudoFullscreen() {
        document.body.classList.add('mobile-fs-active');
        if (window.innerHeight > window.innerWidth) {
            screenContainer.classList.add('mobile-fs-landscape');
            screenContainer.classList.remove('mobile-fs-flat');
        } else {
            screenContainer.classList.add('mobile-fs-flat');
            screenContainer.classList.remove('mobile-fs-landscape');
        }
        updateDimensions();
    }

    function exitMobilePseudoFullscreen() {
        screenContainer.classList.remove('mobile-fs-landscape', 'mobile-fs-flat');
        document.body.classList.remove('mobile-fs-active');
        unlockOrientation();
        updateDimensions();
    }

    function handleScopeFullscreenChange() {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl === screenContainer) {
            if (isMobileDevice()) {
                lockLandscapeOrientation().then((locked) => {
                    updateDimensions();
                    // If orientation lock is blocked/unsupported while still portrait, switch to rotated landscape mode
                    if (!locked && window.innerHeight > window.innerWidth) {
                        const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
                        if (exitFs) {
                            Promise.resolve(exitFs.call(document)).then(() => {
                                enterMobilePseudoFullscreen();
                            }).catch(() => {
                                enterMobilePseudoFullscreen();
                            });
                        } else {
                            enterMobilePseudoFullscreen();
                        }
                    }
                });
            } else {
                updateDimensions();
            }
        } else if (!fsEl) {
            unlockOrientation();
            if (!screenContainer.classList.contains('mobile-fs-landscape') &&
                !screenContainer.classList.contains('mobile-fs-flat')) {
                updateDimensions();
            }
        }
    }

    document.addEventListener('fullscreenchange', handleScopeFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleScopeFullscreenChange);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && (screenContainer.classList.contains('mobile-fs-landscape') ||
            screenContainer.classList.contains('mobile-fs-flat'))) {
            exitMobilePseudoFullscreen();
        }
    });

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', (e) => {
            e.stopPropagation();

            if (screenContainer.classList.contains('mobile-fs-landscape') ||
                screenContainer.classList.contains('mobile-fs-flat')) {
                exitMobilePseudoFullscreen();
                return;
            }

            const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
            if (!fsEl) {
                const reqFs = screenContainer.requestFullscreen || screenContainer.webkitRequestFullscreen;
                if (reqFs) {
                    Promise.resolve(reqFs.call(screenContainer)).then(() => {
                        if (isMobileDevice()) {
                            lockLandscapeOrientation().then((locked) => {
                                updateDimensions();
                                if (!locked && window.innerHeight > window.innerWidth) {
                                    const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
                                    if (exitFs) {
                                        Promise.resolve(exitFs.call(document)).finally(() => {
                                            enterMobilePseudoFullscreen();
                                        });
                                    } else {
                                        enterMobilePseudoFullscreen();
                                    }
                                }
                            });
                        }
                    }).catch(() => {
                        if (isMobileDevice()) {
                            enterMobilePseudoFullscreen();
                        } else if (videoEl.webkitEnterFullscreen) {
                            videoEl.webkitEnterFullscreen();
                        }
                    });
                } else if (isMobileDevice()) {
                    enterMobilePseudoFullscreen();
                } else if (videoEl.webkitEnterFullscreen) {
                    videoEl.webkitEnterFullscreen();
                }
            } else {
                const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
                if (exitFs) {
                    Promise.resolve(exitFs.call(document)).finally(() => {
                        unlockOrientation();
                        updateDimensions();
                    });
                }
            }
        });
    }
}

// ====================================
// INITIALIZE ON DOM LOAD
// ====================================
function initApp() {
    // Loading screen
    initLoadingScreen();
    
    // Start countdown
    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Initialize features
    initHeroVideo();
    initCinemaScopes();
    initTrailerModal();
    initReminder();
    initSmoothScroll();
    initScrollAnimations();
    initScrollProgress();
    initBackToTop();
    initKeyboardShortcuts();
    initCursorGlow();
    initParallax();
    initMobileNotice();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
