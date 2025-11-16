/**
 * Modern Recent Posts Widget for Blogger/Blogspot
 *
 * @fileoverview Displays recent blog posts with customizable options
 * @version 2.0.0
 * @license MIT
 *
 * Configuration via window.recentPostsConfig:
 * - numposts: Number of posts to display (default: 5)
 * - showpostdate: Show publication date (default: true)
 * - showpostsummary: Show post summary (default: true)
 * - numchars: Number of characters in summary (default: 100)
 * - containerId: ID of container element (default: 'recent-posts-widget')
 *
 * Usage:
 * <div id="recent-posts-widget"></div>
 * <script src="recent-posts.min.js"></script>
 * <script src="YOUR_BLOG_URL/feeds/posts/default?alt=json-in-script&callback=showRecentPosts"></script>
 */

(function (window, document) {
  'use strict';

  // Configuration with sensible defaults
  const config = {
    numposts: 5,
    showpostdate: true,
    showpostsummary: true,
    numchars: 100,
    containerId: 'recent-posts-widget',
    ...window.recentPostsConfig
  };

  // Month names for date formatting
  const MONTH_NAMES = [
    '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  /**
   * Safely extracts text content from HTML
   * @param {string} html - HTML string to process
   * @returns {string} Cleaned text content
   */
  function stripHTML(html) {
    if (!html || typeof html !== 'string') return '';

    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || div.innerText || '';
  }

  /**
   * Formats a date string into readable format
   * @param {string} dateString - ISO date string
   * @returns {string} Formatted date (e.g., "Jan 15 2024")
   */
  function formatDate(dateString) {
    if (!dateString) return '';

    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();

      return `${MONTH_NAMES[month]} ${day} ${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  }

  /**
   * Extracts the alternate link from entry links
   * @param {Array} links - Array of link objects
   * @returns {string} Post URL or empty string
   */
  function getPostURL(links) {
    if (!Array.isArray(links)) return '';

    const alternateLink = links.find(link => link.rel === 'alternate');
    return alternateLink?.href || '';
  }

  /**
   * Truncates text to specified length at word boundary
   * @param {string} text - Text to truncate
   * @param {number} maxLength - Maximum length
   * @returns {string} Truncated text
   */
  function truncateText(text, maxLength) {
    if (!text || text.length <= maxLength) return text;

    const truncated = text.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');

    return lastSpace > 0
      ? truncated.substring(0, lastSpace) + '...'
      : truncated + '...';
  }

  /**
   * Creates a DOM element with specified attributes and content
   * @param {string} tag - HTML tag name
   * @param {Object} attrs - Attributes object
   * @param {string|Node} content - Element content
   * @returns {HTMLElement} Created element
   */
  function createElement(tag, attrs = {}, content = '') {
    const element = document.createElement(tag);

    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'className') {
        element.className = value;
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(element.style, value);
      } else {
        element.setAttribute(key, value);
      }
    });

    if (typeof content === 'string') {
      element.textContent = content;
    } else if (content instanceof Node) {
      element.appendChild(content);
    }

    return element;
  }

  /**
   * Main function to display recent posts
   * @param {Object} json - JSON feed from Blogger API
   */
  function showRecentPosts(json) {
    try {
      // Validate input
      if (!json || !json.feed || !Array.isArray(json.feed.entry)) {
        console.error('Invalid JSON feed structure');
        return;
      }

      // Find container element
      const container = document.getElementById(config.containerId);
      if (!container) {
        console.error(`Container element #${config.containerId} not found`);
        return;
      }

      // Clear existing content
      container.innerHTML = '';

      // Create list element
      const listElement = createElement('ul', { className: 'lvduit-recent-post' });

      // Process entries
      const entries = json.feed.entry.slice(0, config.numposts);

      entries.forEach((entry, index) => {
        if (!entry) return;

        // Extract post data
        const title = entry.title?.$t || 'Untitled';
        const postURL = getPostURL(entry.link);
        const publishedDate = entry.published?.$t;
        const content = entry.content?.$t || entry.summary?.$t || '';

        // Create list item
        const listItem = createElement('li');

        // Add post title link
        if (postURL) {
          const titleLink = createElement('a', { href: postURL }, title);
          listItem.appendChild(titleLink);
        } else {
          listItem.textContent = title;
        }

        // Add date if enabled
        if (config.showpostdate && publishedDate) {
          const dateText = document.createTextNode(' - ' + formatDate(publishedDate));
          listItem.appendChild(dateText);
        }

        // Add summary if enabled
        if (config.showpostsummary && content) {
          const cleanContent = stripHTML(content);
          const summary = truncateText(cleanContent, config.numchars);

          if (summary) {
            const summaryElement = createElement('div', {
              className: 'post-summary'
            }, summary);
            listItem.appendChild(summaryElement);
          }
        }

        listElement.appendChild(listItem);
      });

      // Add to container
      container.appendChild(listElement);

    } catch (error) {
      console.error('Error displaying recent posts:', error);

      // Display user-friendly error message
      const container = document.getElementById(config.containerId);
      if (container) {
        container.innerHTML = '<p class="error">Unable to load recent posts. Please try again later.</p>';
      }
    }
  }

  // Expose function globally
  window.showRecentPosts = showRecentPosts;

  // Auto-initialize if container exists on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const container = document.getElementById(config.containerId);
      if (container) {
        container.setAttribute('data-recent-posts-ready', 'true');
      }
    });
  }

})(window, document);
