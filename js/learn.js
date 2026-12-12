"use strict";

/* ---------- RA 10173 rights ---------- */
(function(){
  const rights = [
   ["Be informed","You have the right to know whether your personal data will be, is being, or was processed, including why and how."],
   ["Access","You may ask for reasonable access to the personal data an organization holds about you."],
   ["Object","You may object to certain kinds of processing, and you can withhold or withdraw consent where consent is the basis."],
   ["Correct","You may dispute inaccurate or outdated personal data and ask for it to be corrected."],
   ["Erase or block","Under certain conditions, such as data that is unlawfully obtained or no longer needed, you may ask for it to be suspended, blocked, removed, or destroyed."],
   ["Damages","You may be entitled to compensation if you suffer harm from inaccurate, false, unlawfully obtained, or unauthorized use of your data."],
   ["Data portability","Where data is processed electronically, you may obtain a copy in a commonly used electronic format."],
   ["File a complaint","You may bring a privacy complaint to the National Privacy Commission."]
  ];
  const box = $("rightsChips"), panel = $("rightsPanel");
  rights.forEach(([name, text]) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = name; b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      box.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c === b)));
      panel.replaceChildren();
      const t = document.createElement("strong"); t.textContent = name + ". ";
      panel.append(t, document.createTextNode(text));
      panel.classList.remove("pop"); void panel.offsetWidth; panel.classList.add("pop");
    });
    box.append(b);
  });
})();

