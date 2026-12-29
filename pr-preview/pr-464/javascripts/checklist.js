/*
  Checklists that remember their ticks.

  <div class="checklist" data-checklist="onboarding" markdown> around ordinary
  task lists. The ticks are kept in the reader's own browser (localStorage),
  under the page path, the checklist name and the text of the item, so adding
  or reordering items on the page does not shift them. Nothing is sent anywhere.

  Material's instant navigation replaces the document without firing
  DOMContentLoaded again, so the setup runs inside document$.subscribe().
*/

function checklistKey(list, text) {
  const name = list.dataset.checklist || "list";
  return "checklist:" + location.pathname + ":" + name + ":" + text.trim().replace(/\s+/g, " ");
}

function checklistCount(list) {
  /* One count per group: a bold paragraph followed by its task list. */
  list.querySelectorAll(":scope > ul.task-list").forEach(function (ul) {
    const head = ul.previousElementSibling;
    if (!head || head.tagName !== "P") return;
    let count = head.querySelector(".checklist__count");
    if (!count) {
      count = document.createElement("span");
      count.className = "checklist__count";
      head.appendChild(count);
    }
    const boxes = ul.querySelectorAll(":scope > li > .task-list-control > input");
    const done = ul.querySelectorAll(":scope > li > .task-list-control > input:checked").length;
    count.textContent = done + " of " + boxes.length + " done";
    count.classList.toggle("checklist__count--all", done === boxes.length);
  });
}

document$.subscribe(function () {
  document.querySelectorAll(".checklist").forEach(function (list) {
    if (list.dataset.ready) return;
    list.dataset.ready = "1";
    const boxes = list.querySelectorAll(".task-list-control > input[type=checkbox]");
    boxes.forEach(function (box) {
      const item = box.closest("li");
      const key = checklistKey(list, item.textContent);
      box.disabled = false;
      box.checked = localStorage.getItem(key) === "1";
      box.addEventListener("change", function () {
        if (box.checked) localStorage.setItem(key, "1");
        else localStorage.removeItem(key);
        checklistCount(list);
      });
    });
    /* Footer: where the ticks live, and a way to start again. */
    const foot = document.createElement("p");
    foot.className = "checklist__foot";
    const note = document.createElement("span");
    note.textContent = "Your ticks are saved in this browser only.";
    const clear = document.createElement("button");
    clear.type = "button";
    clear.className = "checklist__clear";
    clear.textContent = "Clear all ticks";
    clear.addEventListener("click", function () {
      boxes.forEach(function (box) {
        box.checked = false;
        localStorage.removeItem(checklistKey(list, box.closest("li").textContent));
      });
      checklistCount(list);
    });
    foot.append(note, clear);
    list.appendChild(foot);
    checklistCount(list);
  });
});
