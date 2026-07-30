/* ===========================================================================
   settings-admin.js — hidden prototype "admin" control surface for settings pages.
   Injects a subtle floating pill at the bottom-center of the viewport that opens
   a small panel of admin/design controls.

   A page opts in by defining a <template id="admin-controls"> whose contents are
   moved into the panel. Pages without that template get no pill at all, so the
   mechanism is shared but only appears where controls exist.

   Classic (non-module) script — include at the end of <body>:
     <script src="shared/settings-admin.js"></script>
   =========================================================================== */
(function () {
  function init() {
    var tpl = document.getElementById("admin-controls");
    if (!tpl || !("content" in tpl)) return; // no controls on this page → no pill

    // Floating pill (bottom-center)
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "admin-fab";
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-label", "Prototype admin controls");
    fab.innerHTML = '<i class="fa-solid fa-sliders" aria-hidden="true"></i><span>Admin</span>';

    // Panel
    var panel = document.createElement("div");
    panel.className = "admin-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Prototype controls");
    panel.hidden = true;

    var head = document.createElement("div");
    head.className = "admin-panel-head";
    head.innerHTML = '<span>Prototype controls</span>';
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "admin-panel-close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
    head.appendChild(closeBtn);

    var body = document.createElement("div");
    body.className = "admin-panel-body";
    body.appendChild(tpl.content.cloneNode(true));

    panel.appendChild(head);
    panel.appendChild(body);
    document.body.appendChild(panel);
    document.body.appendChild(fab);

    function setOpen(open) {
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", String(open));
      fab.classList.toggle("is-active", open);
    }
    fab.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(panel.hidden);
    });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    // Dismiss on outside click / Escape
    document.addEventListener("click", function (e) {
      if (panel.hidden) return;
      if (!panel.contains(e.target) && e.target !== fab && !fab.contains(e.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) setOpen(false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
