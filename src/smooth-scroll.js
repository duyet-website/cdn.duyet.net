/**
 * SmoothScroll for websites v2.0.0
 * Licensed under the terms of the MIT license.
 *
 * Original Authors:
 *  - Balazs Galambosi (maintainer)
 *  - Michael Herf (Pulse Algorithm)
 *
 * Modernized by: Duyet
 * Enhancements: ES6+, Better browser support, Error handling, Reduced motion support
 *
 * @fileoverview Provides smooth scrolling behavior for mouse wheel and keyboard events
 */

(function (window, document) {
  'use strict';

  // Check for reduced motion preference
  const prefersReducedMotion = () => {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  };

  // Browser detection (improved)
  const userAgent = window.navigator.userAgent.toLowerCase();
  const browserSupport = {
    isChrome: /chrome|chromium|crios/i.test(userAgent),
    isFirefox: /firefox|fxios/i.test(userAgent),
    isSafari: /safari/i.test(userAgent) && !/chrome/i.test(userAgent),
    isEdge: /edg/i.test(userAgent),
    isMouseWheelSupported: 'onmousewheel' in document || 'onwheel' in document
  };

  // Default configuration
  const defaultOptions = {
    // Scrolling Core
    frameRate: 300, // [Hz]
    animationTime: 1000, // [ms]
    stepSize: 85, // [px]

    // Pulse (less tweakable)
    pulseAlgorithm: true,
    pulseScale: 8,
    pulseNormalize: 1,

    // Acceleration
    accelerationDelta: 20,
    accelerationMax: 1,

    // Keyboard Settings
    keyboardSupport: true,
    arrowScroll: 50, // [px]

    // Other
    touchpadSupport: true,
    fixedBackground: true,
    excluded: '',

    // New: respect user preferences
    respectReducedMotion: true
  };

  // Merge user options with defaults
  const options = {
    ...defaultOptions,
    ...(window.smoothScrollOptions || {})
  };

  // Key codes
  const KEY = {
    LEFT: 37,
    UP: 38,
    RIGHT: 39,
    DOWN: 40,
    SPACEBAR: 32,
    PAGEUP: 33,
    PAGEDOWN: 34,
    END: 35,
    HOME: 36
  };

  // State variables
  let isExcluded = false;
  let isFrame = false;
  let direction = { x: 0, y: 0 };
  let initDone = false;
  let root = document.documentElement;
  let activeElement;
  let deltaBuffer = [120, 120, 120];
  let que = [];
  let pending = false;
  let lastScroll = Date.now();
  let cache = {};
  let deltaBufferTimer;

  /**
   * Clears the cache periodically
   */
  const clearCache = () => {
    setInterval(() => {
      cache = {};
    }, 10000);
  };

  /**
   * Generates unique ID for elements
   */
  const uniqueID = (() => {
    let i = 0;
    return (el) => el.uniqueID || (el.uniqueID = i++);
  })();

  /**
   * Tests if smooth scrolling should be enabled
   */
  function initTest() {
    // Respect reduced motion preference
    if (options.respectReducedMotion && prefersReducedMotion()) {
      console.info('SmoothScroll: Respecting prefers-reduced-motion setting');
      return false;
    }

    const disableKeyboard = false;

    if (disableKeyboard) {
      removeEvent('keydown', keydown);
    }

    if (options.keyboardSupport && !disableKeyboard) {
      addEvent('keydown', keydown);
    }

    return true;
  }

  /**
   * Initializes smooth scrolling
   */
  function init() {
    try {
      if (!document.body) return;

      const body = document.body;
      const html = document.documentElement;
      const windowHeight = window.innerHeight;
      const scrollHeight = body.scrollHeight;

      // Check compat mode for root element
      root = document.compatMode.indexOf('CSS') >= 0 ? html : body;
      activeElement = body;

      if (!initTest()) {
        return; // Exit if reduced motion is preferred
      }

      initDone = true;

      // Check if running in iframe
      if (window.top !== window.self) {
        isFrame = true;
      }

      // Fix for areas left and right of content not triggering mousewheel
      if (!isFrame && scrollHeight > windowHeight) {
        if (
          body.offsetHeight <= windowHeight ||
          html.offsetHeight <= windowHeight
        ) {
          html.style.height = 'auto';

          // Clearfix
          if (root.offsetHeight <= windowHeight) {
            const underlay = document.createElement('div');
            underlay.style.clear = 'both';
            body.appendChild(underlay);
          }
        }
      }

      // Disable fixed background
      if (!options.fixedBackground && !isExcluded) {
        body.style.backgroundAttachment = 'scroll';
        html.style.backgroundAttachment = 'scroll';
      }

      clearCache();
    } catch (error) {
      console.error('SmoothScroll initialization error:', error);
    }
  }

  /**
   * Direction check helper
   */
  function directionCheck(x, y) {
    x = x > 0 ? 1 : -1;
    y = y > 0 ? 1 : -1;
    if (direction.x !== x || direction.y !== y) {
      direction.x = x;
      direction.y = y;
      que = [];
      lastScroll = 0;
    }
  }

  /**
   * Viscous fluid with pulse for acceleration and decay
   * Michael Herf's algorithm
   */
  function pulse_(x) {
    x = x * options.pulseScale;

    if (x < 1) {
      // Acceleration
      return x - (1 - Math.exp(-x));
    } else {
      // Tail
      const start = Math.exp(-1);
      x -= 1;
      const expx = 1 - Math.exp(-x);
      return start + expx * (1 - start);
    }
  }

  function pulse(x) {
    if (x >= 1) return 1;
    if (x <= 0) return 0;

    if (options.pulseNormalize === 1) {
      options.pulseNormalize /= pulse_(1);
    }
    return pulse_(x) * options.pulseNormalize;
  }

  /**
   * Pushes scroll actions to queue
   */
  function scrollArray(elem, left, top, delay = 1000) {
    directionCheck(left, top);

    if (options.accelerationMax !== 1) {
      const now = Date.now();
      const elapsed = now - lastScroll;

      if (elapsed < options.accelerationDelta) {
        let factor = (1 + 30 / elapsed) / 2;
        if (factor > 1) {
          factor = Math.min(factor, options.accelerationMax);
          left *= factor;
          top *= factor;
        }
      }
      lastScroll = now;
    }

    // Push scroll command to queue
    que.push({
      x: left,
      y: top,
      lastX: left < 0 ? 0.99 : -0.99,
      lastY: top < 0 ? 0.99 : -0.99,
      start: Date.now()
    });

    if (pending) return;

    const scrollWindow = elem === document.body;

    const step = () => {
      const now = Date.now();
      let scrollX = 0;
      let scrollY = 0;

      for (let i = 0; i < que.length; i++) {
        const item = que[i];
        const elapsed = now - item.start;
        const finished = elapsed >= options.animationTime;

        let position = finished ? 1 : elapsed / options.animationTime;

        // Apply pulse algorithm
        if (options.pulseAlgorithm) {
          position = pulse(position);
        }

        const x = (item.x * position - item.lastX) >> 0;
        const y = (item.y * position - item.lastY) >> 0;

        scrollX += x;
        scrollY += y;

        item.lastX += x;
        item.lastY += y;

        if (finished) {
          que.splice(i, 1);
          i--;
        }
      }

      // Perform scroll
      if (scrollWindow) {
        window.scrollBy(scrollX, scrollY);
      } else {
        if (scrollX) elem.scrollLeft += scrollX;
        if (scrollY) elem.scrollTop += scrollY;
      }

      if (!left && !top) {
        que = [];
      }

      if (que.length) {
        requestFrame(step, elem, delay / options.frameRate + 1);
      } else {
        pending = false;
      }
    };

    requestFrame(step, elem, 0);
    pending = true;
  }

  /**
   * Mouse wheel handler
   */
  function wheel(event) {
    if (!initDone) {
      init();
    }

    const target = event.target;
    const overflowing = overflowingAncestor(target);

    if (
      !overflowing ||
      event.defaultPrevented ||
      isNodeName(activeElement, 'embed') ||
      (isNodeName(target, 'embed') && /\.pdf/i.test(target.src))
    ) {
      return true;
    }

    let deltaX = event.wheelDeltaX || event.deltaX || 0;
    let deltaY = event.wheelDeltaY || event.deltaY || 0;

    // Use wheelDelta if deltaX/Y not available
    if (!deltaX && !deltaY) {
      deltaY = event.wheelDelta || event.detail || 0;
    }

    // Handle different delta modes
    if (event.deltaMode === 1) {
      // Line mode
      deltaX *= 40;
      deltaY *= 40;
    } else if (event.deltaMode === 2) {
      // Page mode
      deltaX *= 800;
      deltaY *= 800;
    }

    // Check for touchpad
    if (options.touchpadSupport && isTouchpad(Math.abs(deltaY))) {
      return true;
    }

    // Scale by step size
    if (Math.abs(deltaX) > 1.2) {
      deltaX *= options.stepSize / 120;
    }
    if (Math.abs(deltaY) > 1.2) {
      deltaY *= options.stepSize / 120;
    }

    // Invert for natural scrolling
    scrollArray(overflowing, -deltaX, -deltaY);
    event.preventDefault();
  }

  /**
   * Keyboard handler
   */
  function keydown(event) {
    const target = event.target;
    const modifier =
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      (event.shiftKey && event.keyCode !== KEY.SPACEBAR);

    // Do nothing if user is editing text or using modifier
    if (
      /input|textarea|select|embed/i.test(target.nodeName) ||
      target.isContentEditable ||
      event.defaultPrevented ||
      modifier
    ) {
      return true;
    }

    // Spacebar should trigger button press
    if (isNodeName(target, 'button') && event.keyCode === KEY.SPACEBAR) {
      return true;
    }

    let x = 0;
    let y = 0;
    const elem = overflowingAncestor(activeElement);
    const clientHeight = elem === document.body ? window.innerHeight : elem.clientHeight;

    switch (event.keyCode) {
      case KEY.UP:
        y = -options.arrowScroll;
        break;
      case KEY.DOWN:
        y = options.arrowScroll;
        break;
      case KEY.SPACEBAR:
        y = (event.shiftKey ? 1 : -1) * clientHeight * 0.9;
        break;
      case KEY.PAGEUP:
        y = -clientHeight * 0.9;
        break;
      case KEY.PAGEDOWN:
        y = clientHeight * 0.9;
        break;
      case KEY.HOME:
        y = -elem.scrollTop;
        break;
      case KEY.END:
        const damt = elem.scrollHeight - elem.scrollTop - clientHeight;
        y = damt > 0 ? damt + 10 : 0;
        break;
      case KEY.LEFT:
        x = -options.arrowScroll;
        break;
      case KEY.RIGHT:
        x = options.arrowScroll;
        break;
      default:
        return true;
    }

    scrollArray(elem, x, y);
    event.preventDefault();
  }

  /**
   * Mousedown handler for updating active element
   */
  function mousedown(event) {
    activeElement = event.target;
  }

  /**
   * Finds overflowing ancestor
   */
  function setCache(elems, overflowing) {
    for (let i = elems.length; i--; ) {
      cache[uniqueID(elems[i])] = overflowing;
    }
    return overflowing;
  }

  function overflowingAncestor(el) {
    const elems = [];
    const rootScrollHeight = root.scrollHeight;

    do {
      const cached = cache[uniqueID(el)];
      if (cached) {
        return setCache(elems, cached);
      }

      elems.push(el);

      if (rootScrollHeight === el.scrollHeight) {
        if (!isFrame || root.clientHeight + 10 < rootScrollHeight) {
          return setCache(elems, document.body);
        }
      } else if (el.clientHeight + 10 < el.scrollHeight) {
        const overflow = getComputedStyle(el).getPropertyValue('overflow-y');
        if (overflow === 'scroll' || overflow === 'auto') {
          return setCache(elems, el);
        }
      }
    } while ((el = el.parentNode));

    return setCache(elems, document.body);
  }

  /**
   * Event helpers
   */
  function addEvent(type, fn, bubble = false) {
    window.addEventListener(type, fn, bubble);
  }

  function removeEvent(type, fn, bubble = false) {
    window.removeEventListener(type, fn, bubble);
  }

  function isNodeName(el, tag) {
    return (el?.nodeName || '').toLowerCase() === tag.toLowerCase();
  }

  /**
   * Touchpad detection
   */
  function isTouchpad(deltaY) {
    if (!deltaY) return false;

    deltaBuffer.push(Math.abs(deltaY));
    deltaBuffer.shift();
    clearTimeout(deltaBufferTimer);

    const allEquals =
      deltaBuffer[0] === deltaBuffer[1] && deltaBuffer[1] === deltaBuffer[2];
    const allDivisible =
      isDivisible(deltaBuffer[0], 120) &&
      isDivisible(deltaBuffer[1], 120) &&
      isDivisible(deltaBuffer[2], 120);

    return !(allEquals || allDivisible);
  }

  function isDivisible(n, divisor) {
    return Math.floor(n / divisor) === n / divisor;
  }

  /**
   * Request animation frame with fallback
   */
  const requestFrame =
    window.requestAnimationFrame ||
    window.webkitRequestAnimationFrame ||
    window.mozRequestAnimationFrame ||
    function (callback, element, delay) {
      window.setTimeout(callback, delay || 1000 / 60);
    };

  /**
   * Initialize on load (modern browser support)
   */
  function initializeWhenReady() {
    if (browserSupport.isMouseWheelSupported) {
      addEvent('mousedown', mousedown);
      addEvent('wheel', wheel); // Standard event
      addEvent('mousewheel', wheel); // Legacy support
      addEvent('DOMMouseScroll', wheel); // Firefox legacy

      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(init, 100);
      } else {
        addEvent('load', init);
      }
    } else {
      console.warn('SmoothScroll: Mouse wheel not supported in this browser');
    }
  }

  // Initialize
  initializeWhenReady();

  // Expose configuration function
  window.SmoothScroll = {
    version: '2.0.0',
    configure: (newOptions) => {
      Object.assign(options, newOptions);
    },
    destroy: () => {
      removeEvent('mousedown', mousedown);
      removeEvent('wheel', wheel);
      removeEvent('mousewheel', wheel);
      removeEvent('DOMMouseScroll', wheel);
      removeEvent('keydown', keydown);
      initDone = false;
    }
  };
})(window, document);
