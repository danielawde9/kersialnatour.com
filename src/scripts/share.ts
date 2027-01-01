const messageTime = 4000;
let lastMessage = "";

for (const box of document.querySelectorAll<HTMLElement>("[data-share]")) {
  const { url, title } = box.dataset;
  const open = box.querySelector<HTMLButtonElement>("[data-share-open]");
  const copy = box.querySelector<HTMLButtonElement>("[data-share-copy]");
  const status = box.querySelector<HTMLElement>("[data-share-status]");
  if (!url || !open || !copy || !status) continue;

  let timer = 0;
  const report = (text: string) => {
    // VoiceOver skips a message equal to the last one, so make it differ.
    lastMessage = text === lastMessage ? `${text}\u00A0` : text;
    status.textContent = lastMessage;
    clearTimeout(timer);
    timer = window.setTimeout(() => (status.textContent = ""), messageTime);
  };

  open.hidden = !("share" in navigator);
  open.addEventListener("click", () => {
    navigator.share({ title, url }).catch((error: unknown) => {
      // Closing the share sheet is a choice, not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      report("ما مشيت المشاركة. انسخ الرابط.");
    });
  });
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      report("انتسخ الرابط");
    } catch {
      report("ما انتسخ الرابط. انسخو من شريط العنوان.");
    }
  });
  box.hidden = false;
}
