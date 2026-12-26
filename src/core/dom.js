/**
 * Small, dependency-free DOM helpers to keep component code readable and safe.
 */

export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function setText(element, text) {
  if (element) {
    element.textContent = text;
  }
}

export function toggleHidden(element, isHidden) {
  if (!element) return;
  element.hidden = Boolean(isHidden);
}

/**
 * Create a DOM element with attributes, classes, and children safely.
 */
export function createElement(tag, options = {}, children = []) {
  const element = document.createElement(tag);

  if (options.className) {
    element.className = options.className;
  }

  if (options.text) {
    element.textContent = options.text;
  }

  if (options.attrs) {
    Object.entries(options.attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        element.setAttribute(key, String(value));
      }
    });
  }

  children.forEach((child) => {
    if (child === null || child === undefined) return;
    if (typeof child === 'string') {
      element.appendChild(document.createTextNode(child));
    } else {
      element.appendChild(child);
    }
  });

  return element;
}

/**
 * Announces status updates to assistive technologies via a polite ARIA live region.
 */
export function announceStatus(message) {
  const region = document.getElementById('sr-announcer');
  if (!region) return;
  region.textContent = '';
  // Clearing then setting ensures screen readers announce repeated messages.
  window.setTimeout(() => {
    region.textContent = message;
  }, 30);
}
