// The public page and the staff preview share the same layout, artwork and formatted copy.
(async function () {
  const { specialsUrl: origin, initialSpecial } = window.NEHA_CONFIG;
  const login = document.querySelector("#staff-login");
  const heading = document.querySelector("#special-heading");
  const note = document.querySelector("#special-note");
  const image = document.querySelector("#special-image");
  let key;
  let token;

  const art = image?.parentElement;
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

  function renderMessage(message) {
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

  function show(special) {
    heading.textContent = special.heading;
    renderMessage(special.message);
    applyType(heading, typography("heading", special.presentation?.heading));
    applyType(note, typography("message", special.presentation?.message));
    showArt(art, image, special);
    if (!login) art.href = special.image;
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
    if (record.revision === 0) return { ...initialSpecial, revision: 0, path: null };
    if (!Number.isInteger(record.revision) || typeof record.message !== "string" ||
        typeof record.heading !== "string" || typeof record.description !== "string" ||
        (record.image && !/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(record.image))) {
      throw new Error("Invalid special");
    }
    return {
      ...record,
      path: record.image,
      image: record.image ? origin + "/storage/v1/object/public/specials/" + record.image : initialSpecial.image
    };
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
      flyer.src = toSpecial(record).image;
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
      if (age >= 0 && age < 60000) return toSpecial(record);
    } catch {
      // Storage can be disabled in private browsing.
    }
  }

  if (!login) {
    const sheet = document.querySelector(".specials-sheet");
    function display(special) {
      if (image.getAttribute("src") !== special.image) {
        art.classList.add("pending");
        art.hidden = false;
        image.onload = () => art.classList.remove("pending");
        image.onerror = () => { art.hidden = true; };
      }
      show(special);
      sheet.setAttribute("aria-busy", "false");
    }

    if (!origin) {
      display(initialSpecial);
      return;
    }
    const prefetched = takePrefetch();
    if (prefetched) display(prefetched);
    // Always recheck for a staff update, even after an instant first render.
    try {
      const options = { signal: AbortSignal.timeout?.(10000) };
      key = await loadKey(options);
      const current = toSpecial(await readRecord(options));
      if (current.revision !== prefetched?.revision) display(current);
    } catch {
      sheet.setAttribute("aria-busy", "false");
    }
    return;
  }

  const loginStatus = document.querySelector("#login-status");
  const editor = document.querySelector("#editor");
  const form = document.querySelector("#edit-special");
  const fields = form.elements;
  const status = document.querySelector("#editor-status");
  const submit = form.querySelector('[type="submit"]');
  const signIn = login.querySelector('[type="submit"]');
  const signOut = document.querySelector("#sign-out");
  const preview = document.querySelector("#try-preview");
  const email = login.querySelector('[type="email"]');
  const password = login.querySelector('[type="password"]');
  let published;
  let upload;
  let previewUrl;
  const formats = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

  const tools = form.querySelectorAll(".type-tools");
  const editArt = document.querySelector("#edit-art");
  const editImage = editArt.querySelector(".edit-image");
  const dialog = document.querySelector("#draft-preview");
  let turn = 0;

  for (const group of tools) {
    const name = group.dataset.for;
    for (const [key, choices] of Object.entries(typeOptions)) {
      const select = document.createElement("select");
      select.name = name + "-" + key;
      select.setAttribute("aria-label", name + " " + key);
      for (const choice of choices) select.add(new Option(choice, choice));
      group.append(select);
    }
    const buttons = document.createElement("span");
    group.append(buttons);
    for (const key of emphasis) {
      const button = document.createElement("button");
      button.type = "button";
      button.name = name + "-" + key;
      button.setAttribute("aria-label", name + " " + key);
      button.title = key;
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
      heading: fields.heading.value.trim(),
      description: fields.description.value.trim(),
      message: fields.message.value.trim(),
      presentation: { turn, fit: fields.fit.value, heading: readType("heading"), message: readType("message") }
    };
  }

  function refresh() {
    const special = { ...draft(), image: previewUrl || published.image };
    showArt(editArt, editImage, special);
    for (const name of ["heading", "message"]) applyType(fields[name], special.presentation[name]);
    if (origin) status.textContent = fields.flyer.validationMessage;
  }

  for (const button of form.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      turn = (turn + Number(button.dataset.step) + 360) % 360;
      refresh();
    });
  }
  document.querySelector("#see-draft").addEventListener("click", () => {
    show({ ...draft(), image: previewUrl || published.image });
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  document.querySelector("#close-draft").addEventListener("click", () => dialog.close());

  function openEditor(special) {
    published = special;
    form.reset();
    for (const name of ["heading", "description", "message"]) fields[name].value = special[name];
    turn = validTurn(special.presentation?.turn);
    fields.fit.value = special.presentation?.fit === "cover" ? "cover" : "contain";
    for (const name of ["heading", "message"]) {
      const style = typography(name, special.presentation?.[name]);
      for (const key of Object.keys(typeOptions)) fields[name + "-" + key].value = style[key];
      for (const key of emphasis) fields[name + "-" + key].ariaPressed = String(style[key]);
    }
    login.hidden = true;
    editor.hidden = false;
    refresh();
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
    preview.addEventListener("click", () => openEditor(initialSpecial));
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
    signIn.disabled = true;
    loginStatus.textContent = "Signing in…";
    try {
      const response = await request("/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.value.trim(), password: password.value })
      });
      token = (await response.json()).access_token;
      const access = await request("/rest/v1/specials_editors?select=user_id");
      if (!(await access.json()).length) {
        loginStatus.textContent = "This account does not have permission to edit specials.";
        token = null;
        return;
      }
      openEditor(toSpecial(await readRecord()));
    } catch (error) {
      token = null;
      loginStatus.textContent = error.status === 400 ? "Check your email and password and try again." :
        "Unable to sign in. Please try again.";
    } finally {
      password.value = "";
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

  form.addEventListener("input", refresh);

  fields.flyer.addEventListener("change", async () => {
    const file = fields.flyer.files[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    upload = null;
    submit.disabled = true;
    fields.flyer.setCustomValidity("");
    if (file) {
      const url = URL.createObjectURL(file);
      try {
        if (!formats[file.type] || file.size > 6 * 1024 * 1024) throw new Error();
        const test = new Image();
        test.src = url;
        await test.decode();
        if (file !== fields.flyer.files[0]) return URL.revokeObjectURL(url);
        previewUrl = url;
        upload = file;
        fields.description.value = "";
        turn = 0;
        fields.fit.value = "contain";
      } catch {
        URL.revokeObjectURL(url);
        if (file !== fields.flyer.files[0]) return;
        fields.flyer.setCustomValidity("Choose a valid JPG, PNG or WebP image up to 6 MB.");
      }
    }
    if (!upload) {
      fields.description.value = published.description;
      turn = validTurn(published.presentation?.turn);
      fields.fit.value = published.presentation?.fit === "cover" ? "cover" : "contain";
    }
    refresh();
    submit.disabled = false;
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!token || submit.disabled) return;
    const changes = draft();
    if (!changes.heading || !changes.message || !changes.description) {
      status.textContent = "Enter a heading, image description and message.";
      return;
    }
    const controls = [...fields, signOut];
    controls.forEach(control => { control.disabled = true; });
    status.textContent = "Publishing…";
    try {
      let path = published.path;
      if (upload) {
        path = crypto.randomUUID() + "." + formats[upload.type];
        await request("/storage/v1/object/specials/" + path, {
          method: "POST", headers: { "Content-Type": upload.type }, body: upload
        });
      }
      // A stale tab must never replace another editor’s newer version.
      const revision = published.revision + 1;
      const response = await request(row + "&revision=eq." + published.revision, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ ...changes, image: path, revision })
      });
      if (!(await response.json()).length) {
        status.textContent = "The page changed or access was removed. Reload and sign in to check the latest version.";
        return;
      }
      const savedImage = path ? origin + "/storage/v1/object/public/specials/" + path : initialSpecial.image;
      published = { ...changes, revision, path, image: savedImage };
      // Discard any earlier homepage visit before the editor checks the result.
      try { sessionStorage.removeItem(cacheKey); } catch { /* Storage is optional. */ }
      showArt(editArt, editImage, published);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = null;
      fields.flyer.value = "";
      upload = null;
      status.textContent = "Published. Your changes are live.";
    } catch (error) {
      status.textContent = [401, 403].includes(error.status) ? "Please sign in again to publish." :
        "Couldn’t confirm publication. Check the public page before retrying.";
    } finally {
      controls.forEach(control => { control.disabled = false; });
    }
  });
})();
