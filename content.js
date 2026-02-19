const script = document.createElement("script");
script.src = chrome.runtime.getURL("injected.js");
script.onload = function () { this.remove(); };
(document.head || document.documentElement).appendChild(script);

window.addEventListener("fssb_bet_detected", function (event) {
  chrome.runtime.sendMessage({
    type: "SHOW_MAXSTAKE_NOTIFICATION",
    payload: event.detail,
  });
});
