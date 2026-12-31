/* Email links copy the address instead of opening a mail app,
   then show a short "Copied email!" toast. Styles live in theme.css. */
(function () {
  let toast;
  let hideTimer;

  function showToast(text) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "copy-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    // restart the animation if it is already showing
    toast.classList.remove("is-shown");
    void toast.offsetWidth;
    toast.classList.add("is-shown");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => toast.classList.remove("is-shown"), 2000);
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    ta.remove();
    return ok;
  }

  async function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    return fallbackCopy(text);
  }

  document.addEventListener("click", async (e) => {
    const link = e.target.closest('a[href^="mailto:"]');
    if (!link) return;
    e.preventDefault();
    const address = decodeURIComponent(
      link.getAttribute("href").slice(7).split("?")[0]
    );
    if (await copy(address)) {
      showToast("Copied email!");
    } else {
      // copying is blocked: fall back to the mail app
      window.location.href = link.href;
    }
  });
})();
