/* ==========================================================================
   Smart Coat Painting & Construction JavaScript
   Interactions: Sticky Header, Mobile Menu, Before/After Slider,
                 Reviews Carousel, Tabs, Form Validation & Success Modal
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* --- 1. Sticky Header scroll behavior --- */
  const header = document.getElementById('main-header');
  const scrollThreshold = 40; // Approx height of announcement bar

  window.addEventListener('scroll', () => {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('sticky');
    } else {
      header.classList.remove('sticky');
    }
  });


  /* --- 2. Mobile Menu Toggle --- */
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('open');
  });

  // Close menu when clicking nav link
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Manage active state highlights
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Close mobile menu if open
      if (navMenu.classList.contains('open')) {
        menuToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('open');
      }
    });
  });


  /* --- 3. Before/After Image Slider Drag/Swipe Logic --- */
  const initBeforeAfterSliders = () => {
    const sliders = document.querySelectorAll('.before-after-slider');

    sliders.forEach(slider => {
      const beforeContainer = slider.querySelector('.img-before');
      const handle = slider.querySelector('.slider-handle');
      let isDragging = false;

      const updateSlider = (clientX) => {
        const rect = slider.getBoundingClientRect();
        // Calculate pointer offset relative to slider container width
        let percentage = ((clientX - rect.left) / rect.width) * 100;
        
        // Clamp percentage between 0% and 100%
        percentage = Math.max(0, Math.min(100, percentage));

        // Update elements width/position
        beforeContainer.style.width = `${percentage}%`;
        handle.style.left = `${percentage}%`;
      };

      // Mouse Events
      handle.addEventListener('mousedown', (e) => {
        isDragging = true;
        slider.classList.add('dragging');
        e.preventDefault();
      });

      window.addEventListener('mouseup', () => {
        if (isDragging) {
          isDragging = false;
          slider.classList.remove('dragging');
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        updateSlider(e.clientX);
      });

      // Touch Events (Mobile Support)
      handle.addEventListener('touchstart', (e) => {
        isDragging = true;
        slider.classList.add('dragging');
      });

      window.addEventListener('touchend', () => {
        if (isDragging) {
          isDragging = false;
          slider.classList.remove('dragging');
        }
      });

      window.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        if (e.touches.length > 0) {
          updateSlider(e.touches[0].clientX);
        }
      });

      // Click to position slider anywhere on the container
      slider.addEventListener('click', (e) => {
        // Prevent click if clicking the handle button directly to avoid double triggers
        if (e.target.closest('.handle-button')) return;
        updateSlider(e.clientX);
      });
    });
  };

  initBeforeAfterSliders();


  /* --- 4. Portfolio Tabs switcher --- */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.portfolio-pane');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Remove active states
      tabButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      tabPanes.forEach(pane => pane.classList.remove('active'));

      // Set active states
      button.classList.add('active');
      button.setAttribute('aria-selected', 'true');
      
      const paneId = button.getAttribute('aria-controls');
      const activePane = document.getElementById(paneId);
      activePane.classList.add('active');
      
      // Reinitialize slider handle width to 50% on tab switch to avoid hidden layout bugs
      const beforeContainer = activePane.querySelector('.img-before');
      const handle = activePane.querySelector('.slider-handle');
      if (beforeContainer && handle) {
        beforeContainer.style.width = '50%';
        handle.style.left = '50%';
      }
    });
  });


  /* --- 5. Reviews Slider Auto-play Carousel --- */
  const carousel = document.getElementById('reviews-carousel');
  const reviewCards = carousel.querySelectorAll('.review-card');
  const dots = document.querySelectorAll('#carousel-dots .dot');
  let currentReviewIndex = 0;
  let carouselInterval;

  const showReview = (index) => {
    // Clamp index
    if (index >= reviewCards.length) currentReviewIndex = 0;
    else if (index < 0) currentReviewIndex = reviewCards.length - 1;
    else currentReviewIndex = index;

    // Shift carousel
    carousel.style.transform = `translateX(-${currentReviewIndex * 100}%)`;

    // Highlight dot
    dots.forEach(dot => dot.classList.remove('active'));
    dots[currentReviewIndex].classList.add('active');
  };

  const startAutoPlay = () => {
    carouselInterval = setInterval(() => {
      showReview(currentReviewIndex + 1);
    }, 5000); // Shift every 5 seconds
  };

  const resetAutoPlay = () => {
    clearInterval(carouselInterval);
    startAutoPlay();
  };

  // Dots click controls
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.getAttribute('data-index'), 10);
      showReview(index);
      resetAutoPlay();
    });
  });

  // Start Carousel
  startAutoPlay();


  /* --- 6. Lead Capture Form Validation & Success Modal --- */
  const quoteForm = document.getElementById('quote-form');
  const successModal = document.getElementById('success-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalDismissBtn = document.getElementById('modal-dismiss-btn');
  const submitButton = document.getElementById('submit-quote-btn');
  const successName = document.getElementById('user-success-name');
  const successPhone = document.getElementById('user-success-phone');

  quoteForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Stop page reload

    // Basic Input Validation
    const nameInput = document.getElementById('form-name');
    const phoneInput = document.getElementById('form-phone');
    const emailInput = document.getElementById('form-email');
    const propertyInput = document.getElementById('form-property');
    const serviceInput = document.getElementById('form-service');

    if (!nameInput.value.trim() || !phoneInput.value.trim() || !emailInput.value.trim() || !propertyInput.value || !serviceInput.value) {
      alert('Please fill out all required fields.');
      return;
    }

    // Phone Format Verification (simple digits-only verification)
    const phoneClean = phoneInput.value.replace(/\D/g, '');
    if (phoneClean.length < 10) {
      alert('Please enter a valid 10-digit phone number.');
      phoneInput.focus();
      return;
    }

    // Simulate Server Request (Loading State)
    submitButton.disabled = true;
    const originalText = submitButton.innerText;
    submitButton.innerText = 'Sending Request...';

    setTimeout(() => {
      // Injects user details into success modal
      successName.innerText = nameInput.value.trim().split(' ')[0]; // Show first name
      
      // Format phone number nicely for modal: (XXX) XXX-XXXX
      const match = phoneClean.match(/^(\d{3})(\d{3})(\d{4})$/);
      if (match) {
        successPhone.innerText = `(${match[1]}) ${match[2]}-${match[3]}`;
      } else {
        successPhone.innerText = phoneInput.value.trim();
      }

      // Reset Button State
      submitButton.disabled = false;
      submitButton.innerText = originalText;

      // Show Success Modal Popup
      successModal.classList.add('show');
      
      // Reset Quote Form
      quoteForm.reset();
    }, 1200); // 1.2s artificial delay for premium look & feel
  });

  // Close Modal functions
  const closeModal = () => {
    successModal.classList.remove('show');
  };

  modalCloseBtn.addEventListener('click', closeModal);
  modalDismissBtn.addEventListener('click', closeModal);
  
  // Close modal when clicking dark overlay
  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
      closeModal();
    }
  });

  // Close modal on Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal.classList.contains('show')) {
      closeModal();
    }
  });

});
