// Loaded on the staff page only. Reorder the existing controls so file inputs,
// formatting, dates and unsaved text always travel with their special.
window.NehaEditor = (() => {
  function orderList(blocks, updateControls) {
    const panel = document.querySelector("#special-order");
    const list = panel.querySelector("ol");
    const notice = panel.querySelector('[role="status"]');
    const template = document.querySelector("#order-template");
    let drag;

    function move(from, to) {
      if (from === to || from < 0 || to < 0 || to >= blocks.length) return;
      const [block] = blocks.splice(from, 1);
      blocks.splice(to, 0, block);
      block.root.parentElement.insertBefore(block.root, blocks[to + 1]?.root || null);
      updateControls();
      notice.textContent = "Moved special " + (from + 1) + " to position " + (to + 1) + ".";
    }

    function finishDrag() {
      if (!drag) return;
      drag.item.classList.remove("dragging");
      drag.target?.classList.remove("drop-target");
      drag = null;
    }
    list.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || !event.target.matches(".drag-handle")) return;
      event.preventDefault();
      list.setPointerCapture(event.pointerId);
      drag = { item: event.target.closest("li"), pointer: event.pointerId };
      drag.item.classList.add("dragging");
    });
    list.addEventListener("pointermove", event => {
      if (drag?.pointer !== event.pointerId) return;
      const item = document.elementFromPoint(event.clientX, event.clientY)?.closest("li");
      drag.target?.classList.remove("drop-target");
      drag.target = item?.parentElement === list ? item : null;
      drag.target?.classList.add("drop-target");
    });
    list.addEventListener("pointerup", event => {
      if (drag?.pointer !== event.pointerId) return;
      const rows = [...list.children];
      const { item, target } = drag;
      finishDrag();
      move(rows.indexOf(item), rows.indexOf(target));
    });
    list.addEventListener("lostpointercapture", finishDrag);
    document.addEventListener("keydown", event => { if (event.key === "Escape") finishDrag(); });

    return function renderOrder() {
      finishDrag();
      panel.hidden = blocks.length < 2;
      list.replaceChildren(...blocks.map(({ root }, index) => {
        const item = template.content.firstElementChild.cloneNode(true);
        const jump = item.querySelector(".jump-special");
        const heading = root.querySelector('[name="heading"]').value.trim() || "Untitled special";
        const expired = root.querySelector(".expiration-hint").classList.contains("expired");
        jump.textContent = (index + 1) + ". " + (expired ? "Expired · " : "") + heading;
        jump.addEventListener("click", () => {
          root.querySelector("h2").focus();
          root.scrollIntoView({ block: "start" });
        });
        for (const button of item.querySelectorAll("[data-move]")) {
          const step = Number(button.dataset.move);
          button.disabled = !blocks[index + step];
          button.setAttribute("aria-label", "Move special " + (index + 1) + (step < 0 ? " up" : " down"));
          button.addEventListener("click", () => {
            move(index, index + step);
            const row = list.children[index + step];
            const same = row.querySelector('[data-move="' + step + '"]');
            (same.disabled ? row.querySelector(".jump-special") : same).focus();
          });
        }
        return item;
      }));
    };
  }

  // RLS scopes both the draft record and its new photos to the current editor.
  // Published photos can be referenced by path until an editor replaces them.
  function draftStore(request, toSpecial, formats) {
    const table = "/rest/v1/specials_drafts";
    const bucket = "/storage/v1/object/specials-drafts";
    const headers = { "Content-Type": "application/json", Prefer: "return=representation" };
    const validImage = path => typeof path === "string" && /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path);
    let saved;
    let editing = false;

    async function read() {
      const response = await request(table + "?select=version,saved_at,base_revision,offers", { signal: AbortSignal.timeout?.(10000) });
      [saved] = await response.json();
      editing = false;
    }

    async function resume() {
      const specials = await Promise.all(saved.offers.map(async offer => {
        const special = toSpecial(offer);
        if (offer.draftImage) {
          if (!validImage(offer.draftImage)) throw new Error("Invalid photo");
          const response = await request("/storage/v1/object/authenticated/specials-drafts/" + offer.draftImage);
          const file = await response.blob();
          if (!formats[file.type] || !file.size || file.size > 6 * 1024 * 1024) throw new Error("Invalid photo");
          special.upload = file;
          special.draftImage = offer.draftImage;
        } else if (offer.empty) {
          special.image = null;
          special.path = undefined;
        }
        return special;
      }));
      editing = true;
      return specials;
    }

    // Only remove superseded private files after a confirmed version change.
    async function cleanup(old, current = []) {
      const keep = new Set(current.map(offer => offer.draftImage));
      const prefixes = old.map(offer => offer.draftImage).filter(path => validImage(path) && !keep.has(path));
      if (!prefixes.length) return;
      try {
        await request(bucket, { method: "DELETE", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prefixes }) });
      } catch { /* An unused file stays private if cleanup is interrupted. */ }
    }

    async function save(blocks, revision) {
      const offers = [];
      for (const block of blocks) {
        const file = block.file();
        let draftImage = block.draftImage;
        if (file && !draftImage) {
          draftImage = crypto.randomUUID() + "." + formats[file.type];
          await request(bucket + "/" + draftImage, {
            method: "POST", headers: { "Content-Type": file.type }, body: file
          });
        }
        offers.push({ ...block.draft(), image: block.path ?? null, draftImage,
          empty: !file && block.path === undefined });
      }
      const previous = saved?.offers || [];
      const data = { offers, base_revision: revision, version: crypto.randomUUID(), saved_at: new Date().toISOString() };
      const response = await request(saved ? table + "?version=eq." + saved.version : table, {
        method: saved ? "PATCH" : "POST", headers, body: JSON.stringify(data)
      });
      const [result] = await response.json();
      if (!result) return false;
      saved = result;
      editing = true;
      blocks.forEach((block, i) => { block.draftImage = offers[i].draftImage; });
      await cleanup(previous, offers);
      return true;
    }

    async function discard() {
      const response = await request(table + "?version=eq." + saved.version, { method: "DELETE", headers });
      const [removed] = await response.json();
      if (!removed) return false;
      saved = null;
      editing = false;
      await cleanup(removed.offers);
      return true;
    }

    return { read, resume, save, discard, get saved() { return saved; }, get editing() { return editing; } };
  }
  return { orderList, draftStore };
})();
