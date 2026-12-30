// Receive from the original browser only. No credential goes through a URL or through GitHub.
const original = "https://slopescope-snowcard-explorer.mintcasar.chatgpt.site";
const statusLine = document.querySelector("[role=status]");
const link = document.querySelector("a");
const oldPage = window.opener;
const home = new URL("./", location.href);
home.search = location.search;
link.href = home.href;
if (
  oldPage &&
  window.top === window &&
  location.origin === "https://nehce.github.io"
) {
  window.addEventListener("message", function receive(e) {
    if (
      e.source !== oldPage ||
      e.origin !== original ||
      e.data?.type !== "atlas-move-v1"
    )
      return;
    window.removeEventListener("message", receive);
    const { saved, token, name } = e.data;
    const fav = "alpine-atlas.saved.v1",
      guest = "alpine-atlas-review-token",
      nick = "alpine-atlas-review-name";
    try {
      const current = JSON.parse(localStorage.getItem(fav) || "[]");
      if (
        !Array.isArray(current) ||
        !Array.isArray(saved) ||
        !saved.every((s) => typeof s === "string" && /^[a-z0-9_-]+$/i.test(s))
      )
        throw Error();
      const combined = Array.from(new Set([...current, ...saved]));
      localStorage.setItem(fav, JSON.stringify(combined));
      const active = localStorage.getItem(guest);
      const alternate = localStorage.getItem(guest + "-alternate");
      const conflict = Boolean(active && token && active !== token);
      if (token) {
        if (
          !/^[a-zA-Z0-9_-]{16,100}$/.test(token) ||
          (conflict && alternate && alternate !== token)
        )
          throw Error();
        const suffix = conflict ? "-alternate" : "";
        localStorage.setItem(guest + suffix, token);
        if (name && !localStorage.getItem(nick + suffix))
          localStorage.setItem(nick + suffix, name);
      }
      oldPage.postMessage({ type: "atlas-copied-v1" }, original);
      window.opener = null;
      if (conflict || localStorage.getItem("atlas-session-v1")) {
        statusLine.textContent =
          "收藏与访客身份已保留。请在新站「我的内容」中退出邮箱账号后查看访客内容。如有两个访客身份，可随时切换。";
        return;
      }
      location.replace(home.href);
    } catch {
      statusLine.textContent =
        "未完成迁移。旧站的收藏和访客身份仍保留，请允许浏览器存储后重试。";
    }
  });
  oldPage.postMessage({ type: "atlas-ready-v1" }, original);
}
