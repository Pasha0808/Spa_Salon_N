// The public page and the staff preview share the same uncropped image and copy.
(async function () {
  const { specialsUrl: origin, initialSpecial } = window.NEHA_CONFIG;
  const login = document.querySelector("#staff-login");
  const heading = document.querySelector("#special-heading");
  const note = document.querySelector("#special-note");
  const image = document.querySelector("#special-image");
  let key;
  let token;

  function show(special) {
    heading.textContent = special.heading;
    note.textContent = special.message;
    image.alt = special.description;
    image.src = special.image;
    if (image.parentElement.matches("a")) image.parentElement.href = special.image;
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

  async function loadKey() {
    const response = await fetch(origin + "/storage/v1/object/public/site-config/publishable.txt");
    const value = (await response.text()).trim();
    if (!response.ok || !value.startsWith("sb_publishable_")) throw new Error("Missing public configuration");
    return value;
  }

  const row = "/rest/v1/salon_special?id=eq.1";
  async function readSpecial() {
    const response = await request(row);
    const [record] = await response.json();
    if (record.revision === 0) return { ...initialSpecial, revision: 0, path: null };
    return {
      ...record,
      path: record.image,
      image: record.image ? origin + "/storage/v1/object/public/specials/" + record.image : initialSpecial.image
    };
  }

  if (!login) {
    if (!origin) return show(initialSpecial);
    // Avoid displaying a past promotion while retrieving the current one.
    image.parentElement.hidden = true;
    heading.textContent = "Loading specials…";
    try {
      key = await loadKey();
      const special = await readSpecial();
      show(special);
      await image.decode();
      image.parentElement.hidden = false;
    } catch {
      heading.textContent = "Current specials";
      note.textContent = "Please contact us for this week’s offers.";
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

  function draft() {
    return {
      heading: fields.heading.value.trim(),
      description: fields.description.value.trim(),
      message: fields.message.value.trim()
    };
  }

  function openEditor(special) {
    published = special;
    form.reset();
    for (const name of ["heading", "description", "message"]) fields[name].value = special[name];
    login.hidden = true;
    editor.hidden = false;
    show(special);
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
      openEditor(await readSpecial());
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

  form.addEventListener("input", () => {
    show({ ...draft(), image: previewUrl || published.image });
    if (origin) status.textContent = "";
  });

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
      } catch {
        URL.revokeObjectURL(url);
        if (file !== fields.flyer.files[0]) return;
        const message = "Choose a valid JPG, PNG or WebP image up to 6 MB.";
        fields.flyer.setCustomValidity(message);
        status.textContent = message;
      }
    }
    if (!upload) fields.description.value = published.description;
    show({ ...draft(), image: previewUrl || published.image });
    submit.disabled = false;
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!token || submit.disabled) return;
    const changes = draft();
    if (Object.values(changes).some(value => !value)) {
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
      show(published);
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
