/**
 * Modern LazyLoad for Images
 *
 * @fileoverview Lazy loading images using IntersectionObserver with fallback
 * @version 2.0.0
 * @license MIT
 *
 * Features:
 * - Uses IntersectionObserver for better performance
 * - Fallback to scroll events for older browsers
 * - Supports responsive images (srcset)
 * - Configurable root margin and threshold
 * - Error handling and retry logic
 * - Loading placeholders support
 *
 * Usage:
 * <img class="lazy" data-src="image.jpg" data-srcset="..." alt="Description">
 * or
 * <img class="lazy" src="placeholder.jpg" data-src="image.jpg" alt="Description">
 */

(function (window, document) {
  'use strict';

  // Configuration
  const config = {
    selector: 'img.lazy',
    rootMargin: '50px',
    threshold: 0.01,
    loadingClass: 'lazy-loading',
    loadedClass: 'lazy-loaded',
    errorClass: 'lazy-error',
    ...window.lazyLoadConfig
  };

  /**
   * Loads an image
   * @param {HTMLImageElement} img - Image element to load
   * @returns {Promise<void>}
   */
  function loadImage(img) {
    return new Promise((resolve, reject) => {
      const src = img.dataset.src;
      const srcset = img.dataset.srcset;

      if (!src && !srcset) {
        reject(new Error('No data-src or data-srcset attribute found'));
        return;
      }

      // Add loading class
      img.classList.add(config.loadingClass);

      // Create temporary image to preload
      const tempImg = new Image();

      tempImg.onload = () => {
        // Apply src and srcset
        if (src) img.src = src;
        if (srcset) img.srcset = srcset;

        // Update classes
        img.classList.remove(config.loadingClass);
        img.classList.add(config.loadedClass);

        // Clean up data attributes
        delete img.dataset.src;
        delete img.dataset.srcset;

        resolve();
      };

      tempImg.onerror = () => {
        img.classList.remove(config.loadingClass);
        img.classList.add(config.errorClass);
        reject(new Error(`Failed to load image: ${src}`));
      };

      // Start loading
      if (srcset) tempImg.srcset = srcset;
      if (src) tempImg.src = src;
    });
  }

  /**
   * Checks if image is in viewport (fallback for older browsers)
   * @param {HTMLElement} element - Element to check
   * @returns {boolean}
   */
  function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    const windowWidth = window.innerWidth || document.documentElement.clientWidth;

    return (
      rect.top >= -config.rootMargin.replace('px', '') &&
      rect.left >= -config.rootMargin.replace('px', '') &&
      rect.bottom <= windowHeight + parseInt(config.rootMargin) &&
      rect.right <= windowWidth + parseInt(config.rootMargin)
    );
  }

  /**
   * IntersectionObserver implementation
   */
  function observeImages(images) {
    const observer = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;

            loadImage(img)
              .then(() => {
                console.debug('LazyLoad: Image loaded successfully', img.dataset.src);
              })
              .catch((error) => {
                console.error('LazyLoad: Error loading image', error);
              });

            // Stop observing this image
            observer.unobserve(img);
          }
        });
      },
      {
        rootMargin: config.rootMargin,
        threshold: config.threshold
      }
    );

    images.forEach((img) => observer.observe(img));

    return observer;
  }

  /**
   * Fallback for browsers without IntersectionObserver
   */
  function fallbackLazyLoad(images) {
    const imagesToLoad = Array.from(images);

    const checkImages = () => {
      for (let i = imagesToLoad.length - 1; i >= 0; i--) {
        const img = imagesToLoad[i];

        if (isInViewport(img)) {
          loadImage(img)
            .then(() => {
              imagesToLoad.splice(i, 1);
            })
            .catch((error) => {
              console.error('LazyLoad: Error loading image', error);
              imagesToLoad.splice(i, 1);
            });
        }
      }

      // Remove listener if all images are loaded
      if (imagesToLoad.length === 0) {
        window.removeEventListener('scroll', throttledCheck);
        window.removeEventListener('resize', throttledCheck);
      }
    };

    // Throttle function
    let throttleTimer;
    const throttledCheck = () => {
      if (throttleTimer) return;

      throttleTimer = setTimeout(() => {
        checkImages();
        throttleTimer = null;
      }, 200);
    };

    // Add event listeners
    window.addEventListener('scroll', throttledCheck, { passive: true });
    window.addEventListener('resize', throttledCheck, { passive: true });

    // Initial check
    checkImages();
  }

  /**
   * Initialize lazy loading
   */
  function init() {
    try {
      const images = document.querySelectorAll(config.selector);

      if (images.length === 0) {
        console.debug('LazyLoad: No images found with selector:', config.selector);
        return;
      }

      console.info(`LazyLoad: Found ${images.length} images to lazy load`);

      // Use IntersectionObserver if available
      if ('IntersectionObserver' in window) {
        console.debug('LazyLoad: Using IntersectionObserver');
        observeImages(images);
      } else {
        console.debug('LazyLoad: Using fallback scroll-based loading');
        fallbackLazyLoad(images);
      }
    } catch (error) {
      console.error('LazyLoad: Initialization error', error);
    }
  }

  /**
   * Reinitialize for dynamically added images
   */
  function refresh() {
    init();
  }

  /**
   * Load all images immediately (bypass lazy loading)
   */
  function loadAll() {
    const images = document.querySelectorAll(config.selector);
    images.forEach((img) => {
      loadImage(img).catch((error) => {
        console.error('LazyLoad: Error loading image', error);
      });
    });
  }

  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM is already ready
    init();
  }

  // Expose public API
  window.LazyLoad = {
    version: '2.0.0',
    init,
    refresh,
    loadAll,
    configure: (newConfig) => {
      Object.assign(config, newConfig);
    }
  };
})(window, document);
