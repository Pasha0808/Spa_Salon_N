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

  function show(specials) {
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
      const flyer = new Image();
      flyer.fetchPriority = "low";
      flyer.src = toPage(record).specials[0].image;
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
    if (prefetched) show(prefetched.specials);
    // Always recheck for a staff update, even after an instant first render.
    try {
      const options = { signal: AbortSignal.timeout?.(10000) };
      key = await loadKey(options);
      const current = toPage(await readRecord(options));
      if (current.revision !== prefetched?.revision) show(current.specials);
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
    if (!tips.checked || !target?.dataset.help || target === active) return;
    hideTip();
    active = target;
    tip.textContent = target.dataset.help;
    tip.classList.toggle("above", target.getBoundingClientRect().top > 260);
    target.dataset.tipped = "";
    target.setAttribute("aria-describedby", [target.dataset.hint, tip.id].filter(Boolean).join(" "));
    tip.hidden = false;
  }
  editor.addEventListener("pointerover", showTip);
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
    blocks.forEach(({ root }, index) => {
      const title = "Special " + (index + 1);
      root.querySelector("h2").textContent = title;
      const remove = root.querySelector(".remove-special");
      remove.hidden = blocks.length === 1;
      remove.setAttribute("aria-label", "Remove " + title);
    });
    document.querySelector("#offer-count").textContent = blocks.length + " of " + maxOffers + " specials";
    add.disabled = publishing || blocks.length >= maxOffers;
    submit.disabled = seeDraft.disabled = publishing || blocks.some(block => block.pending);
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
    let previewUrl;
    let upload;
    const block = { root, draft, release, pending: false, file: () => upload, path: special.path };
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
        presentation: { turn, fit: fields.fit.value, heading: readType("heading"), message: readType("message") }
      };
    }

    function refresh() {
      const current = draft();
      art.hidden = !current.image;
      if (current.image) showArt(art, image, current);
      for (const name of ["heading", "message"]) applyType(fields[name], current.presentation[name]);
      if (origin) status.textContent = "";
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
    fields.flyer.required = !special.image;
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
      release();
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
          previewUrl = url;
          upload = file;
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
      if (!upload) {
        fields.description.value = special.description || "";
        turn = validTurn(special.presentation?.turn);
        fields.fit.value = special.presentation?.fit === "cover" ? "cover" : "contain";
      }
      fields.description.setCustomValidity("");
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

  function openEditor(page) {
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
      openEditor(toPage(await readRecord()));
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
    hideTip();
    publishing = true;
    const controls = [...form.elements, signOut];
    controls.forEach(control => { control.disabled = true; });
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
      loadBlocks(toPage(saved));
      status.textContent = "Published. Your changes are live.";
    } catch (error) {
      status.textContent = [401, 403].includes(error.status) ? "Please sign in again to publish." :
        "Couldn’t confirm publication. Check the public page before retrying.";
    } finally {
      publishing = false;
      controls.forEach(control => { control.disabled = false; });
      updateControls();
    }
  });
})();
