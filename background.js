chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "SHOW_MAXSTAKE_NOTIFICATION") {
    const { maxStake, minStake, selectionName, potentialReturns, odds } = message.payload;

    const lines = [
      `📌 ${selectionName}`,
      `💰 Stake Máxima: R$ ${maxStake}`,
      `🔻 Stake Mínima: R$ ${minStake}`,
    ];
    if (odds) lines.push(`📊 Odds: ${odds}`);
    if (potentialReturns) lines.push(`💵 Retorno: R$ ${potentialReturns}`);

    chrome.notifications.create(
      `fssb_${Date.now()}`,
      {
        type: "basic",
        iconUrl: "icon.png",
        title: `🎯 Stake Máxima: R$ ${maxStake}`,
        message: lines.join("\n"),
        priority: 2,
      }
    );
  }
});
