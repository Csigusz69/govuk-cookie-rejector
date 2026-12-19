
(() => {
  "use strict";

  let rejected = false;
  let observer;

  const normalize = (value) =>
    (value || "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

  function isRejectButton(element) {
    const text = normalize(
      element.innerText ||
      element.value ||
      element.getAttribute("aria-label")
    );

    return /^reject\s+(?:additional|analytics|optional|non-essential|nonessential)\s+cookies$/.test(text)
      || /^reject all (?:optional )?cookies$/.test(text);
  }

  function hideBanner() {
    document.querySelectorAll(
      ".govuk-cookie-banner"
    ).forEach((banner) => {
      banner.style.setProperty("display", "none", "important");
      banner.setAttribute("aria-hidden", "true");
    });
  }

  function findRejectButton() {
    const elements = document.querySelectorAll(
      ".govuk-cookie-banner button, " +
      ".govuk-cookie-banner input[type='submit'], " +
      ".govuk-cookie-banner input[type='button'], " +
      ".govuk-cookie-banner [role='button']"
    );

    return Array.from(elements).find(isRejectButton);
  }

  function scan() {
    if (rejected) return;

    const button = findRejectButton();

    if (!button) return;

    // Only interact with an enabled, visible Reject control.
    if (button.disabled || button.getAttribute("aria-disabled") === "true") {
      return;
    }

    rejected = true;

    // Perform the website's actual rejection action.
    button.click();

    // Hide the banner only after triggering rejection.
    hideBanner();

    // Watch for a dynamically rendered confirmation message.
    setTimeout(hideBanner, 100);
    setTimeout(hideBanner, 500);

    if (observer) observer.disconnect();
  }

  function start() {
    scan();

    observer = new MutationObserver(scan);

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  start();
})();
