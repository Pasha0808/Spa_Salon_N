// The public page and the staff preview share the same layout, artwork and formatted copy.
(async function () {
  const { specialsUrl: origin, initialSpecial } = window.NEHA_CONFIG;
  const login = document.querySelector("#staff-login");
  const maxOffers = 5;
  const sheet = document.querySelector(".specials-sheet");
  const sheets = sheet?.parentElement;
  let key;
  let token;

  const typeOptions = {
    color: ["Pine", "Olive", "Ink", "Berry", "Plum", "Navy", "Clay", "Teal"],
    size: ["Small", "Medium", "Large", "Extra large"],
    font: ["Serif", "Sans"],
    align: ["Left", "Center", "Right"]
  };
  const emphasis = ["bold", "italic", "underline"];
  const defaults = {
    heading: { color: "Pine", size: "Medium", font: "Serif", align: "Center", bold: true },
    message: { color: "Pine", size: "Medium", font: "Sans", align: "Center" }
  };

  // Only map known values to stylesheet rules. Never render staff HTML or CSS.
  function typography(name, value) {
    const style = {};
    for (const [key, choices] of Object.entries(typeOptions)) {
      style[key] = choices.includes(value?.[key]) ? value[key] : defaults[name][key];
    }
    for (const key of emphasis) {
      style[key] = typeof value?.[key] === "boolean" ? value[key] : !!defaults[name][key];
    }
    return style;
  }

  function applyType(element, style) {
    for (const key of Object.keys(typeOptions)) element.dataset[key] = style[key];
    for (const key of emphasis) element.classList.toggle("is-" + key, style[key]);
  }

  function validTurn(value) {
    return [90, 180, 270].includes(value) ? value : 0;
  }

  function showArt(frame, picture, special) {
    const { turn, fit } = special.presentation || {};
    frame.dataset.turn = validTurn(turn);
    frame.dataset.fit = fit === "cover" ? "cover" : "contain";
    picture.alt = special.description;
    if (picture.getAttribute("src") !== special.image) {
      picture.src = special.image;
      frame.querySelector(".art-backdrop").src = special.image;
    }
  }

  function renderMessage(note, message) {
    note.replaceChildren();
    const phone = window.NEHA_CONFIG.locations[0].phoneHref;
    const links = { "Book your appointment": "booking.html", "nehathreading.com": "index.html" };
    for (const line of message.split("\n")) {
      const offer = line.match(/^(.+?) (\d+ ?MIN) (\$\d+(?:\.\d{2})?)$/i);
      const tel = /^\d{3}-\d{3}-\d{4}$/.test(line) && phone.endsWith(line.replaceAll("-", ""));
      const href = tel ? phone : Object.hasOwn(links, line) && links[line];
      const item = document.createElement(href && !login ? "a" : "div");
      if (offer) {
        item.className = "offer-row";
        for (const part of offer.slice(1)) {
          const cell = document.createElement("span");
          cell.textContent = part;
          if (item.childElementCount) item.append(" ");
          item.append(cell);
        }
      } else {
        if (href) {
          item.className = "offer-link";
          if (!login) item.href = href;
        }
        item.textContent = line || "\u00a0";
      }
      note.append(item);
    }
  }

  // A date is inclusive, in the salon's time zone, even for visitors elsewhere.
  const localDate = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit"
  });
  function isCurrent(special) {
    const end = special.presentation?.expiresOn;
    return !end || end >= localDate.format(new Date());
  }

  function show(specials) {
    specials = specials.filter(isCurrent);
    if (!specials.length) {
      const empty = sheet.cloneNode(true);
      empty.removeAttribute("aria-busy");
      empty.className = "specials-empty";
      empty.querySelector(".special-art").remove();
      empty.querySelector(".special-heading").textContent = "No current specials";
      empty.querySelector(".special-note").textContent = "Please check back soon or contact us about upcoming offers.";
      sheets.replaceChildren(empty);
      return;
    }
    sheets.replaceChildren(...specials.map((special, index) => {
      const section = sheet.cloneNode(true);
      let heading = section.querySelector(".special-heading");
      if (index && heading.tagName === "H1") {
        const title = document.createElement("h2");
        title.className = heading.className;
        heading.replaceWith(title);
        heading = title;
      }
      heading.id = "special-heading-" + index;
      section.setAttribute("aria-labelledby", heading.id);
      section.setAttribute("aria-busy", "false");
      heading.textContent = special.heading;
      const note = section.querySelector(".special-note");
      renderMessage(note, special.message);
      applyType(heading, typography("heading", special.presentation?.heading));
      applyType(note, typography("message", special.presentation?.message));

      const art = section.querySelector(".special-art");
      const image = art.querySelector(".special-image");
      art.hidden = !special.image;
      if (special.image) {
        if (index) art.querySelectorAll("img").forEach(img => { img.loading = "lazy"; });
        art.classList.add("pending");
        image.onload = () => art.classList.remove("pending");
        image.onerror = () => { art.hidden = true; };
        showArt(art, image, special);
        if (!login) art.href = special.image;
      }
      return section;
    }));
  }

  async function request(path, options = {}) {
    const headers = { apikey: key, ...options.headers };
    if (token) headers.Authorization = "Bearer " + token;
    const response = await fetch(origin + path, { ...options, headers, cache: "no-store" });
    if (!response.ok) {
      const error = new Error("Supabase request failed");
      error.status = response.status;
      throw error;
    }
    return response;
  }

  async function loadKey(options) {
    const response = await fetch(origin + "/storage/v1/object/public/site-config/publishable.txt", options);
    const value = (await response.text()).trim();
    if (!response.ok || !value.startsWith("sb_publishable_")) throw new Error("Missing public configuration");
    return value;
  }

  const row = "/rest/v1/salon_special?id=eq.1";
  async function readRecord(options) {
    const response = await request(row, options);
    const [record] = await response.json();
    return record;
  }

  function toSpecial(record) {
    if (typeof record.message !== "string" || typeof record.heading !== "string" ||
        typeof record.description !== "string" ||
        (record.image !== null && (typeof record.image !== "string" ||
          !/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(record.image)))) {
      throw new Error("Invalid special");
    }
    return {
      heading: record.heading, message: record.message, description: record.description,
      presentation: record.presentation, path: record.image,
      image: record.image ? origin + "/storage/v1/object/public/specials/" + record.image : initialSpecial.image
    };
  }

  function toPage(record) {
    const { revision, additional_specials: extra = [] } = record;
    if (!Number.isInteger(revision) || !Array.isArray(extra) || extra.length >= maxOffers) {
      throw new Error("Invalid specials page");
    }
    const first = revision === 0 ? { ...initialSpecial, path: null } : toSpecial(record);
    return { revision, specials: [first, ...extra.map(toSpecial)] };
  }

  // Pass only public content to the next Specials visit in this tab.
  const cacheKey = "neha:special:" + origin;
  if (document.body.classList.contains("home-page")) {
    if (!origin || navigator.connection?.saveData) return;
    try {
      const options = { priority: "low", signal: AbortSignal.timeout?.(10000) };
      key = await loadKey(options);
      const record = await readRecord(options);
      const first = toPage(record).specials.find(isCurrent);
      if (first) {
        const flyer = new Image();
        flyer.fetchPriority = "low";
        flyer.src = first.image;
      }
      sessionStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), record }));
    } catch {
      // Direct loading still works if prefetch or tab storage is unavailable.
    }
    return;
  }

  function takePrefetch() {
    try {
      const saved = sessionStorage.getItem(cacheKey);
      sessionStorage.removeItem(cacheKey);
      if (!saved) return;
      const { time, record } = JSON.parse(saved);
      const age = Date.now() - time;
      if (age >= 0 && age < 60000) return toPage(record);
    } catch {
      // Storage can be disabled in private browsing.
    }
  }

  if (!login) {
    if (!origin) {
      show([initialSpecial]);
      return;
    }
    const prefetched = takePrefetch();
    let page = prefetched;
    let today = localDate.format(new Date());
    if (page) show(page.specials);
    function checkDate() {
      const date = localDate.format(new Date());
      if (page && date !== today) {
        today = date;
        document.querySelector(".image-viewer[open]")?.close();
        show(page.specials);
      }
    }
    window.addEventListener("pageshow", checkDate);
    document.addEventListener("visibilitychange", checkDate);
    // Eastern midnight always falls on a whole UTC hour, including DST.
    function nextHour() {
      setTimeout(() => { checkDate(); nextHour(); }, 3600000 - Date.now() % 3600000);
    }
    nextHour();
    // Always recheck for a staff update, even after an instant first render.
    try {
      const options = { signal: AbortSignal.timeout?.(10000) };
      key = await loadKey(options);
      page = toPage(await readRecord(options));
      if (page.revision !== prefetched?.revision) show(page.specials);
    } catch {
      sheet.setAttribute("aria-busy", "false");
    }
    return;
  }

  const loginStatus = document.querySelector("#login-status");
  const editor = document.querySelector("#editor");
  const form = document.querySelector("#edit-special");
  const status = document.querySelector("#editor-status");
  const submit = form.querySelector('[type="submit"]');
  const signIn = login.querySelector('[type="submit"]');
  const signOut = document.querySelector("#sign-out");
  const preview = document.querySelector("#try-preview");
  const email = login.querySelector('[type="email"]');
  const password = login.querySelector('[type="password"]');
  const save = document.querySelector("#save-password");
  const reveal = document.querySelector("#show-password");
  const offers = document.querySelector("#offers");
  const add = document.querySelector("#add-special");
  const dialog = document.querySelector("#draft-preview");
  const seeDraft = document.querySelector("#see-draft");
  const blocks = [];
  let nextId = 0;
  let revision;
  let publishing = false;
  const formats = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

  const order = window.NehaEditor.orderList(blocks, updateControls);
  const drafts = window.NehaEditor.draftStore(request, toSpecial, formats);
  const saveDraft = document.querySelector("#save-draft");
  const draftBanner = document.querySelector("#saved-draft");
  const resumeDraft = document.querySelector("#resume-draft");
  const discardDraft = document.querySelector("#discard-draft");
  const summary = document.querySelector("#draft-summary");
  let draftsAvailable = false;
  let livePage;

  function showPassword(visible) {
    password.type = visible ? "text" : "password";
    reveal.textContent = visible ? "Hide" : "Show";
    reveal.setAttribute("aria-label", reveal.textContent + " password");
  }
  reveal.addEventListener("click", () => {
    showPassword(password.type === "password");
    password.focus();
  });
  save.parentElement.hidden = !(origin && window.isSecureContext && window.PasswordCredential && navigator.credentials?.store);

  // One tip follows the active control, even in newly added specials.
  const tips = document.querySelector("#show-tips");
  const tip = document.querySelector("#editor-tip");
  let active;
  function hideTip() {
    if (active) {
      active.removeAttribute("data-tipped");
      if (active.dataset.hint) active.setAttribute("aria-describedby", active.dataset.hint);
      else active.removeAttribute("aria-describedby");
      active = null;
    }
    tip.hidden = true;
  }
  function showTip(event) {
    const target = event.target.closest("[data-help]") || event.target.closest("label")?.control;
    if (!tips.checked || !target?.dataset.help || target === active || event.buttons) return;
    hideTip();
    active = target;
    tip.textContent = target.dataset.help;
    tip.classList.toggle("above", target.getBoundingClientRect().top > 260);
    target.dataset.tipped = "";
    target.setAttribute("aria-describedby", [target.dataset.hint, tip.id].filter(Boolean).join(" "));
    tip.hidden = false;
  }
  editor.addEventListener("pointerover", showTip);
  editor.addEventListener("pointerdown", event => {
    if (event.target.closest("#special-order")) hideTip();
  });
  editor.addEventListener("focusin", showTip);
  editor.addEventListener("pointerout", event => {
    if (event.pointerType === "mouse" && (event.target === active || event.target.closest("label")?.control === active)) hideTip();
  });
  editor.addEventListener("focusout", hideTip);
  editor.addEventListener("input", hideTip);
  editor.addEventListener("keydown", event => { if (event.key === "Escape") hideTip(); });
  tips.addEventListener("change", hideTip);
  window.addEventListener("scroll", hideTip, { passive: true });

  const hints = {
    color: "Choose the text color. Pine is deep green and Olive is a softer green.",
    size: "Make the text smaller or larger. Preview the page to check how it fits.",
    font: "Choose Serif for a traditional look or Sans for simple lettering.",
    align: "Place the text on the left, in the center or on the right.",
    bold: "Make the text thicker.", italic: "Slant the text.", underline: "Add a line under the text."
  };

  function updateControls() {
    hideTip();
    blocks.forEach(({ root }, index) => {
      const title = "Special " + (index + 1);
      root.querySelector("h2").textContent = title;
      const remove = root.querySelector(".remove-special");
      remove.hidden = blocks.length === 1;
      remove.setAttribute("aria-label", "Remove " + title);
    });
    order();
    document.querySelector("#reorder-link").hidden = blocks.length < 2;
    document.querySelector("#offer-count").textContent = blocks.length + " of " + maxOffers + " specials";
    add.disabled = publishing || blocks.length >= maxOffers;
    const busy = publishing || blocks.some(block => block.pending);
    submit.disabled = seeDraft.disabled = resumeDraft.disabled = discardDraft.disabled = busy;
    saveDraft.disabled = busy || !draftsAvailable;
    saveDraft.hidden = !origin;
    draftBanner.hidden = !drafts.saved;
    if (drafts.saved) {
      const when = new Date(drafts.saved.saved_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
      const older = drafts.saved.base_revision !== revision;
      summary.textContent = (drafts.editing ? "Editing your draft" : "Private draft") + " · Saved " + when +
        (older ? ". The public page has changed since this draft was saved." : ".");
      resumeDraft.hidden = drafts.editing;
    }
  }

  function createBlock(special = {}) {
    const root = document.querySelector("#special-template").content.firstElementChild.cloneNode(true);
    const id = "offer-" + ++nextId;
    const title = root.querySelector("h2");
    title.id = id;
    root.setAttribute("aria-labelledby", id);
    const fields = {};
    const art = root.querySelector(".edit-art");
    const image = art.querySelector(".edit-image");
    let turn = validTurn(special.presentation?.turn);
    let upload = special.upload;
    let previewUrl = upload && URL.createObjectURL(upload);
    const block = { root, draft, release, pending: false, file: () => upload, path: special.path,
      draftImage: special.draftImage };
    for (const group of root.querySelectorAll(".type-tools")) {
      const name = group.dataset.for;
      for (const [key, choices] of Object.entries(typeOptions)) {
        const select = document.createElement("select");
        select.name = name + "-" + key;
        select.setAttribute("aria-label", name + " " + key);
        for (const choice of choices) select.add(new Option(choice, choice));
        select.dataset.help = hints[key];
        group.append(select);
      }
      const buttons = document.createElement("span");
      group.append(buttons);
      for (const key of emphasis) {
        const button = document.createElement("button");
        button.type = "button";
        button.name = name + "-" + key;
        button.setAttribute("aria-label", name + " " + key);
        button.dataset.help = hints[key];
        button.textContent = key[0].toUpperCase();
        button.className = "is-" + key;
        button.addEventListener("click", () => {
          button.ariaPressed = button.ariaPressed === "true" ? "false" : "true";
          refresh();
        });
        buttons.append(button);
      }
    }

    function readType(name) {
      const style = {};
      for (const key of Object.keys(typeOptions)) style[key] = fields[name + "-" + key].value;
      for (const key of emphasis) style[key] = fields[name + "-" + key].ariaPressed === "true";
      return style;
    }

    function draft() {
      return {
        image: previewUrl || special.image,
        heading: fields.heading.value.trim().replace(/\n+/g, " "),
        description: fields.description.value.trim(),
        message: fields.message.value.trim(),
        presentation: { turn, fit: fields.fit.value, expiresOn: fields.expires.value || null, heading: readType("heading"), message: readType("message") }
      };
    }

    function refresh() {
      const current = draft();
      const hint = root.querySelector(".expiration-hint");
      hint.classList.toggle("expired", !isCurrent(current));
      hint.textContent = !isCurrent(current) ? "Expired. Hidden from visitors and the preview. Change or clear the date to show it again." :
        fields.expires.value ? "Visible through this date in Eastern time." : "Leave blank to keep this special running.";
      art.hidden = !current.image;
      if (current.image) showArt(art, image, current);
      for (const name of ["heading", "message"]) applyType(fields[name], current.presentation[name]);
      if (draftsAvailable) status.textContent = "";
    }

    function release() {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = upload = null;
    }

    for (const control of root.querySelectorAll("[name]")) fields[control.name] = control;
    for (const name of ["heading", "description", "message"]) {
      const field = fields[name];
      field.value = special[name] || "";
      field.addEventListener("input", () => field.setCustomValidity(field.value.trim() ? "" : "Please enter some text."));
    }
    for (const name of ["heading", "message"]) {
      fields[name].id = id + "-" + name;
      root.querySelector('[data-label="' + name + '"]').htmlFor = fields[name].id;
      const style = typography(name, special.presentation?.[name]);
      for (const key of Object.keys(typeOptions)) fields[name + "-" + key].value = style[key];
      for (const key of emphasis) fields[name + "-" + key].ariaPressed = String(style[key]);
    }
    for (const [field, selector] of [[fields.flyer, ".file-hint"], [fields.message, ".message-hint"]]) {
      const hint = root.querySelector(selector);
      hint.id = id + "-" + field.name + "-hint";
      field.dataset.hint = hint.id;
      field.setAttribute("aria-describedby", hint.id);
    }
    const expirationHint = root.querySelector(".expiration-hint");
    expirationHint.id = id + "-expiration";
    fields.expires.value = special.presentation?.expiresOn || "";
    fields.expires.dataset.hint = expirationHint.id;
    fields.expires.setAttribute("aria-describedby", expirationHint.id);
    fields.heading.addEventListener("input", order);
    fields.expires.addEventListener("change", order);
    fields.flyer.required = !special.image && !upload;
    if (!special.image) {
      root.querySelector("label span").textContent = "Choose image";
      root.querySelector(".file-hint").textContent = "JPG, PNG or WebP up to 6 MB.";
    }
    fields.fit.value = special.presentation?.fit === "cover" ? "cover" : "contain";
    root.addEventListener("input", refresh);
    for (const button of root.querySelectorAll("[data-step]")) {
      button.addEventListener("click", () => {
        turn = (turn + Number(button.dataset.step) + 360) % 360;
        refresh();
      });
    }

    fields.flyer.addEventListener("change", async () => {
      const file = fields.flyer.files[0];
      fields.flyer.setCustomValidity("");
      block.pending = !!file;
      updateControls();
      if (file) {
        const url = URL.createObjectURL(file);
        try {
          if (!formats[file.type] || file.size > 6 * 1024 * 1024) throw new Error();
          const test = new Image();
          test.src = url;
          await test.decode();
          if (!root.isConnected || file !== fields.flyer.files[0]) return URL.revokeObjectURL(url);
          release();
          block.draftImage = null;
          previewUrl = url;
          upload = file;
          fields.flyer.required = false;
          fields.description.value = "";
          turn = 0;
          fields.fit.value = "contain";
        } catch {
          URL.revokeObjectURL(url);
          if (!root.isConnected || file !== fields.flyer.files[0]) return;
          fields.flyer.setCustomValidity("Choose a valid JPG, PNG or WebP image up to 6 MB.");
          fields.flyer.reportValidity();
        }
      }
      if (upload) fields.description.setCustomValidity("");
      block.pending = false;
      refresh();
      updateControls();
    });

    root.querySelector(".remove-special").addEventListener("click", () => {
      if (blocks.length === 1 || !confirm("Remove " + title.textContent + " from this draft? The website will change only after you publish.")) return;
      hideTip();
      release();
      const index = blocks.indexOf(block);
      blocks.splice(index, 1);
      root.remove();
      updateControls();
      blocks[Math.min(index, blocks.length - 1)].root.querySelector("h2").focus();
      status.textContent = "Special removed from the draft.";
    });
    blocks.push(block);
    offers.append(root);
    refresh();
    return title;
  }

  add.addEventListener("click", () => {
    if (blocks.length >= maxOffers) return;
    hideTip();
    const title = createBlock();
    updateControls();
    title.focus();
    title.scrollIntoView({ block: "start" });
  });

  seeDraft.addEventListener("click", () => {
    hideTip();
    for (const { root } of blocks) {
      if (!root.querySelector('[name="flyer"]').reportValidity()) return;
    }
    show(blocks.map(block => block.draft()));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  document.querySelector("#close-draft").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => sheets.replaceChildren());

  function loadBlocks(page) {
    revision = page.revision;
    blocks.splice(0).forEach(block => block.release());
    offers.replaceChildren();
    page.specials.forEach(createBlock);
    updateControls();
  }

  // Keep the currently published version separate until the editor chooses
  // to resume. A saved draft can contain blank fields and missing photos.
  async function withLockedEditor(action) {
    if (publishing) return;
    hideTip();
    publishing = true;
    form.inert = true;
    signOut.disabled = true;
    try {
      await action();
    } finally {
      form.inert = false;
      signOut.disabled = publishing = false;
      updateControls();
    }
  }

  const conflictMessage = "Your saved draft changed on another device. Sign in again to see the latest copy.";
  saveDraft.addEventListener("click", () => {
    if (drafts.saved && !drafts.editing && !confirm("Replace your existing private draft with the changes on this page?")) return;
    for (const { root } of blocks) {
      const input = root.querySelector('[name="flyer"]');
      if (input.validity.customError && !input.reportValidity()) return;
      if (!root.querySelector('[name="expires"]').reportValidity()) return;
    }
    withLockedEditor(async () => {
      status.textContent = "Saving your draft…";
      try {
        const saved = await drafts.save(blocks, revision);
        status.textContent = saved ? "Draft saved. Visitors still see the published page." : conflictMessage;
      } catch (error) {
        status.textContent = error.status === 409 ? conflictMessage :
          "Couldn’t confirm the save. Keep this tab open and check your connection or sign in again in another tab.";
      }
    });
  });

  resumeDraft.addEventListener("click", () => {
    const changed = drafts.saved.base_revision !== revision;
    const warning = changed ? "The live page has changed. Review it before publishing this older draft. " : "";
    if (!confirm(warning + "Resume your saved draft? This replaces any unsaved edits in this tab.")) return;
    withLockedEditor(async () => {
      summary.textContent = "Opening your draft…";
      try {
        const specials = await drafts.resume();
        loadBlocks({ revision, specials });
        status.textContent = warning + "Draft loaded. Publish when you’re ready.";
      } catch {
        alert("Couldn’t open the draft and all of its photos. Try signing in again. Your saved copy is unchanged.");
      }
    });
  });

  discardDraft.addEventListener("click", () => {
    if (!confirm("Delete your private draft and its photos? The published page will stay the same." +
      (drafts.editing ? " You’ll return to the published version and lose unsaved edits." : ""))) return;
    withLockedEditor(async () => {
      const wasEditing = drafts.editing;
      try {
        if (!await drafts.discard()) return alert(conflictMessage);
        if (wasEditing) loadBlocks(livePage);
        status.textContent = "Draft discarded.";
      } catch {
        alert("Couldn’t confirm deletion. Sign in again to check your draft.");
      }
    });
  });

  function openEditor(page) {
    livePage = page;
    login.hidden = true;
    editor.hidden = false;
    loadBlocks(page);
    document.querySelector("#editor-heading").focus();
    if (!origin) {
      signOut.textContent = "Exit preview";
      submit.hidden = true;
      status.textContent = "Preview only. Changes stay in this tab.";
    }
  }

  if (!origin) {
    email.disabled = password.disabled = true;
    loginStatus.textContent = "Staff sign-in is awaiting setup. You can preview the editor here.";
    preview.hidden = false;
    preview.addEventListener("click", () => openEditor(toPage({ revision: 0 })));
  } else {
    try {
      key = await loadKey();
      signIn.disabled = false;
    } catch {
      loginStatus.textContent = "Sign-in is unavailable. Please reload or contact the site administrator.";
    }
  }

  login.addEventListener("submit", async event => {
    event.preventDefault();
    if (signIn.disabled) return;
    const credentials = { email: email.value.trim(), password: password.value };
    password.value = "";
    const remember = !save.parentElement.hidden && save.checked;
    showPassword(false);
    email.disabled = password.disabled = reveal.disabled = save.disabled = signIn.disabled = true;
    loginStatus.textContent = "Signing in…";
    try {
      const response = await request("/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
      });
      token = (await response.json()).access_token;
      const access = await request("/rest/v1/specials_editors?select=user_id");
      if (!(await access.json()).length) {
        loginStatus.textContent = "This account does not have permission to edit specials.";
        token = null;
        return;
      }
      const page = toPage(await readRecord());
      try {
        await drafts.read();
        draftsAvailable = true;
      } catch {
        status.textContent = "Private drafts are unavailable. Sign in again to load them.";
      }
      openEditor(page);
      if (remember) {
        try {
          await navigator.credentials.store(new PasswordCredential({ id: credentials.email, password: credentials.password }));
        } catch {
          status.textContent = "Signed in. To save your password, use your browser’s password manager.";
        }
      }
    } catch (error) {
      token = null;
      loginStatus.textContent = error.status === 400 ? "Check your email and password and try again." :
        "Unable to sign in. Please try again.";
    } finally {
      email.disabled = password.disabled = reveal.disabled = save.disabled = false;
      signIn.disabled = false;
    }
  });

  signOut.addEventListener("click", async () => {
    if (token) {
      try { await request("/auth/v1/logout?scope=local", { method: "POST" }); }
      catch { /* The session is held only in memory and ends here. */ }
    }
    location.reload();
  });

  // Keep Enter in a heading from publishing the whole page accidentally.
  form.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.name === "heading" && !event.isComposing) event.preventDefault();
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!token || submit.disabled) return;
    if (drafts.editing && drafts.saved.base_revision !== revision &&
        !confirm("This draft is older than the public page. Replace the current specials with this version?")) return;
    if (!blocks.some(block => isCurrent(block.draft())) &&
        !confirm("All dates have passed. Visitors will see no current specials. Publish anyway?")) return;
    await withLockedEditor(async () => {
      status.textContent = "Publishing…";
      try {
        const changes = [];
        for (const block of blocks) {
          const upload = block.file();
          let path = block.path;
          if (upload) {
            path = crypto.randomUUID() + "." + formats[upload.type];
            await request("/storage/v1/object/specials/" + path, {
              method: "POST", headers: { "Content-Type": upload.type }, body: upload
            });
          }
          changes.push({ ...block.draft(), image: path });
        }
        // A stale tab must never replace another editor’s newer version.
        const [first, ...additional_specials] = changes;
        const response = await request(row + "&revision=eq." + revision, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Prefer: "return=representation" },
          body: JSON.stringify({ ...first, additional_specials, revision: revision + 1 })
        });
        const [saved] = await response.json();
        if (!saved) {
          status.textContent = "The page changed or access was removed. Reload and sign in to check the latest version.";
          return;
        }
        try { sessionStorage.removeItem(cacheKey); } catch { /* Storage is optional. */ }
        livePage = toPage(saved);
        loadBlocks(livePage);
        status.textContent = "Published. Your changes are live.";
        if (drafts.editing) {
          try {
            if (!await drafts.discard()) status.textContent += " A newer draft is still saved.";
          } catch {
            status.textContent += " Your saved draft may still be available.";
          }
        }
      } catch (error) {
        status.textContent = [401, 403].includes(error.status) ? "Please sign in again to publish." :
          "Couldn’t confirm publication. Check the public page before retrying.";
      }
    });
  });
})();
