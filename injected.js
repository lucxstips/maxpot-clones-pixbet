(function () {
  if (window.__fssb_injected__) return;
  window.__fssb_injected__ = true;

  function handleBetPayload(bodyString) {
    try {
      const parsed = JSON.parse(bodyString);
      const bets = Array.isArray(parsed) ? parsed : [parsed];

      bets.forEach((bet) => {
        const maxStake = bet?.maxStake;
        if (maxStake === undefined) return;

        window.dispatchEvent(
          new CustomEvent("fssb_bet_detected", {
            detail: {
              maxStake,
              minStake: bet?.minStake,
              selectionName: bet?.selectionsNames?.[0]?.selectionName || "N/A",
              potentialReturns: bet?.potentialReturns,
              stake: bet?.stake,
              odds: bet?.displayOdds?.Decimal,
            },
          })
        );
      });
    } catch (e) {}
  }

  function isBetUrl(url) {
    if (!url) return false;
    return url.includes("fssb.io") && url.includes("/api/betslip/bets");
  }

  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const [resource, options] = args;
    const url = typeof resource === "string" ? resource : resource?.url;
    const method = (options?.method || "GET").toUpperCase();

    if (isBetUrl(url) && method === "POST") {
      let body = options?.body;

      if (body instanceof Blob) {
        body = await body.text();
      } else if (body instanceof ReadableStream) {
        const reader = body.getReader();
        const chunks = [];
        let done = false;
        while (!done) {
          const { value, done: d } = await reader.read();
          if (value) chunks.push(value);
          done = d;
        }
        body = new TextDecoder().decode(
          chunks.reduce((a, b) => {
            const c = new Uint8Array(a.length + b.length);
            c.set(a, 0); c.set(b, a.length);
            return c;
          })
        );
      }

      if (typeof body === "string") handleBetPayload(body);
    }

    return originalFetch.apply(this, args);
  };

  const OriginalXHR = window.XMLHttpRequest;
  function PatchedXHR() {
    const xhr = new OriginalXHR();
    let _method = "", _url = "";

    const originalOpen = xhr.open.bind(xhr);
    xhr.open = function (method, url, ...rest) {
      _method = (method || "").toUpperCase();
      _url = url || "";
      return originalOpen(method, url, ...rest);
    };

    const originalSend = xhr.send.bind(xhr);
    xhr.send = function (body) {
      if (isBetUrl(_url) && _method === "POST" && typeof body === "string") {
        handleBetPayload(body);
      }
      return originalSend(body);
    };

    return xhr;
  }
  PatchedXHR.prototype = OriginalXHR.prototype;
  window.XMLHttpRequest = PatchedXHR;

})();
