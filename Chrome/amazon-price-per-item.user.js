// ==UserScript==
// @name         Amazon.de price per item
// @namespace    https://github.com/lackovic/notes
// @version      1.0.0
// @description  Compare prices per piece and mark the cheapest search results.
// @match        https://www.amazon.de/s*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
  "use strict";

  const cardSelector = '[data-component-type="s-search-result"][data-asin]';
  const overrides = new Map();
  const money = new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
  const units = "(?:st[uü]ck(?:e)?|stck\\.?|stk\\.?|pieces?|pcs\\.?|counts?|pralinen|pralines?|chocolates?)(?![a-zäöüß])";
  const number = "(?<![\\d.,])([1-9]\\d*)(?![\\d.,])";

  function itemCount(title) {
    const text = title.toLowerCase().replace(/\s+/g, " ");
    // Approximate counts must not compete with exact counts.
    if (/\b(?:over|about|approx\.?|mehr als|ca\.|circa|bis zu|up to|at least|mindestens)\s*\d|\d\s*\+(?!\s*\d)|\d\s*[-–]\s*\d|\d\s*[x×]\s*\d+\s*[x×]\s*\d/i.test(text)) {
      return null;
    }
    const multi = [...text.matchAll(new RegExp(`${number}\\s*[x×]\\s*${number}\\s*(?:individual\\s+)?${units}`, "g"))];
    if (multi.length) {
      const totals = new Set(multi.map(match => Number(match[1]) * Number(match[2])));
      return totals.size === 1 ? [...totals][0] : null;
    }
    const nested = text.match(new RegExp(`${number}\\s*(?:packs?|packungen|boxen)\\s*(?:of|mit|[aà]|zu|je)\\s*${number}\\s*(?:individual\\s+)?${units}`));
    if (nested) return Number(nested[1]) * Number(nested[2]);

    const counts = [...text.matchAll(new RegExp(`${number}\\s*(?:individual\\s+)?${units}`, "g"))];
    if (counts.length) {
      const totals = new Set(counts.map(match => {
        const before = text.slice(0, match.index);
        const extra = before.match(/(?<![\d.,])([1-9]\d*)\s*\+\s*$/);
        return Number(match[1]) + (extra ? Number(extra[1]) : 0);
      }));
      if (totals.size !== 1) return null;
      const pack = text.match(/\b([1-9]\d*)er[\s-]*(?:pack|set)\b|\bpack of ([1-9]\d*)\b|\b([1-9]\d*)\s*(?:packs|packungen)\b/);
      return [...totals][0] * (pack ? Number(pack[1] || pack[2] || pack[3]) : 1);
    }

    // A weight plus a box count does not reveal how many pieces are inside.
    if (/\d\s*(?:kg|g|gram(?:m|s)?|gm|ml|l)\b/.test(text)) return null;
    const packs = [...text.matchAll(/\bpack of ([1-9]\d*)\b|\b([1-9]\d*)er[\s-]*(?:pack|set)\b|(?<![\d.,])([1-9]\d*)[\s-]*pack\b/g)];
    const totals = new Set(packs.map(match => Number(match[1] || match[2] || match[3])));
    return totals.size === 1 ? [...totals][0] : null;
  }

  function priceInCents(price) {
    const symbol = price.querySelector(".a-price-symbol")?.textContent;
    const accessible = price.querySelector(".a-offscreen")?.textContent || "";
    if (!/€|EUR/.test(symbol || accessible)) return null;
    const whole = price.querySelector(".a-price-whole");
    const fraction = price.querySelector(".a-price-fraction");
    if (whole && fraction) {
      const euros = whole.textContent.replace(/\D/g, "");
      const cents = fraction.textContent.trim();
      if (/^\d+$/.test(euros) && /^\d{2}$/.test(cents)) {
        return Number(euros) * 100 + Number(cents);
      }
    }
    const amount = accessible.replace(/€|EUR|\s/g, "");
    if (!/^(?:\d+|\d{1,3}(?:[.,]\d{3})+)[.,]\d{2}$/.test(amount)) return null;
    return Number(amount.slice(0, -3).replace(/[.,]/g, "")) * 100 + Number(amount.slice(-2));
  }

  const style = document.createElement("style");
  style.textContent = `
    .api-panel { display: inline-flex; flex-wrap: wrap; gap: 6px; align-items: center;
      margin: 4px 0 4px 6px; font-size: 13px; }
    .api-value { font-weight: bold; color: #065f46; }
    .api-edit { cursor: pointer; border: 1px solid #888; border-radius: 4px;
      background: #fff; color: #222; font-size: 11px; padding: 2px 5px; }
    .api-card { position: relative !important; }
    .api-badge { position: absolute; top: 8px; right: 8px; z-index: 10;
      max-width: calc(100% - 16px); background: #065f46; color: #fff;
      border-radius: 4px; padding: 5px 8px; font: bold 12px sans-serif;
      pointer-events: none; box-shadow: 0 1px 4px #888; }
  `;
  document.head.append(style);

  function update() {
    observer.disconnect();
    try {
      const entries = [];
      for (const card of document.querySelectorAll(cardSelector)) {
        card.querySelectorAll(".api-panel, .api-badge").forEach(element => element.remove());
        card.classList.remove("api-card");
        if (!card.dataset.asin || card.hidden || !card.getClientRects().length || getComputedStyle(card).visibility === "hidden") continue;
        const price = card.querySelector('.a-price:not(.a-text-price):not([data-a-strike="true"])');
        if (!price) continue;
        const cents = priceInCents(price);
        if (!Number.isSafeInteger(cents) || cents <= 0) continue;
        const title = [...card.querySelectorAll("h2")].map(element => element.textContent).join(" ");
        const key = `${card.dataset.asin}:${title}`;
        const count = overrides.get(key) ?? itemCount(title);
        const validCount = Number.isSafeInteger(count) && count > 0;
        const panel = document.createElement("span");
        panel.className = "api-panel";
        const value = document.createElement("span");
        value.className = "api-value";
        value.textContent = validCount ? `${money.format(cents / 100 / count)} / item (${count} items)` : "Item count unknown";
        value.title = "Per piece, using the displayed price. Excludes shipping, coupons and conditional discounts.";
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "api-edit";
        edit.textContent = validCount ? "Edit count" : "Set count";
        edit.addEventListener("click", event => {
          event.preventDefault();
          event.stopPropagation();
          const input = window.prompt("Total individual items in this offer (all packs combined). Leave empty to restore automatic detection.", validCount ? String(count) : "");
          if (input === null) return;
          if (input.trim() === "") {
            overrides.delete(key);
          } else {
            const manualCount = Number(input);
            if (!/^[1-9]\d*$/.test(input.trim()) || !Number.isSafeInteger(manualCount)) {
              window.alert("Enter a positive whole number of items.");
              return;
            }
            overrides.set(key, manualCount);
          }
          update();
        });
        panel.append(value, edit);
        const link = price.closest("a");
        if (link && card.contains(link)) {
          link.after(panel);
        } else {
          price.after(panel);
        }
        if (validCount) entries.push({ card, cents, count });
      }
      const cheapest = entries.reduce((best, entry) => !best || entry.cents * best.count < best.cents * entry.count ? entry : best, null);
      for (const entry of entries) {
        if (entry.cents * cheapest.count !== cheapest.cents * entry.count) continue;
        entry.card.classList.add("api-card");
        const badge = document.createElement("span");
        badge.className = "api-badge";
        badge.textContent = "Cheapest / item on this page";
        badge.title = "Lowest unrounded per-item price among visible results with known counts, including sponsored listings. Check that the products are comparable.";
        entry.card.append(badge);
      }
    } finally {
      observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "hidden", "data-asin"] });
    }
  }

  let timer;
  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(update, 200);
  });
  update();
})();
