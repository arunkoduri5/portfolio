const $ = (s) => document.querySelector(s);
let data;
function node(parent, type, text, action) {
  const n = document.createElement(type);
  parent.append(n);
  n.textContent = text || "";
  if (action) n.onclick = action;
  return n;
}
async function upload(file) {
  let f = new FormData();
  f.append("file", file);
  let r = await fetch("/admin/files/read", {
    method: "POST",
    headers: { "X-Portfolio": "1" },
    body: f,
  });
  if (!r.ok) throw Error("Use a text PDF or a smaller image under 5 MB.");
  return r.json();
}
const templates = {
  projects: "title category problem solution stack flow notes repo demo images",
  skills: "group items",
  journey: "date title detail",
  achievements: "title detail",
  sources: "title detail",
};
function show() {
  let root = $("#fields");
  root.replaceChildren();
  for (let [k, template] of Object.entries({ profile: "", ...templates })) {
    let group = node(root, "details");
    node(group, "summary", k);
    let items = template ? data[k] : [data[k]];
    items.forEach((obj, i) => {
      let box = node(group, "div");
      box.className = "box";
      for (let [field, val] of Object.entries(obj)) {
        let label = node(box, "label", field + " ");
        let input = node(
          label,
          typeof val === "boolean" || val.length < 76 ? "input" : "textarea",
        );
        if (typeof val === "boolean") {
          input.type = "checkbox";
          input.checked = val;
          input.onchange = () => (obj[field] = input.checked);
        } else {
          input.value = val;
          input.oninput = () => (obj[field] = input.value);
        }
        if (field === "images") {
          let f = node(label, "input");
          f.type = "file";
          f.accept = "image/png,image/jpeg,image/webp";
          f.onchange = async () => {
            try {
              let x = await upload(f.files[0]);
              if (x.url)
                input.value = obj.images = (obj.images + " " + x.url).trim();
            } catch (e) {
              alert(e.message);
            }
          };
        }
      }
      if (template) {
        if (i)
          node(box, "button", "Move up", () => {
            items.splice(i - 1, 0, ...items.splice(i, 1));
            show();
          });
        node(box, "button", "Remove", () => {
          items.splice(i, 1);
          show();
        });
      }
    });
    group.open = k === window.editing;
    group.ontoggle = () => {
      if (group.open) window.editing = k;
    };
    if (template)
      node(group, "button", "Add entry", () => {
        let x = Object.fromEntries(template.split(" ").map((f) => [f, ""]));
        if (k === "projects") x.featured = false;
        items.push(x);
        window.editing = k;
        show();
      });
  }
}
async function save(state) {
  let r = await fetch("/admin/" + state, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Portfolio": "1" },
    body: JSON.stringify(data),
  });
  $("output").textContent = r.ok
    ? state === "draft"
      ? "Draft saved"
      : "Published"
    : "Invalid fields or session";
}
$("#save").onclick = () => save("draft");
$("#publish").onclick = () => {
  if (confirm("Publish all changes and reviewed notes?")) save("public");
};
$("#pdf").onchange = async (e) => {
  try {
    let f = e.target.files[0];
    $("#review").value = (
      /\.(txt|md)$/i.test(f.name)
        ? await f.text()
        : (await upload(f)).text || ""
    ).replace(
      /[\w.+-]+@[\w.-]+|\b\d{10}\b|Credential ID:\s*\d+/gi,
      "[removed]",
    );
  } catch (e) {
    alert(e.message);
  }
};
$("#approve").onclick = () => {
  let detail = $("#review").value.trim();
  if (detail) {
    data.sources.push({ title: "Reviewed document", detail });
    $("#review").value = "";
    window.editing = "sources";
    show();
  }
};
fetch("/admin/data")
  .then((r) => r.json())
  .then((x) => {
    data = x.data;
    show();
    $("#inbox").textContent = x.messages.join("\n\n") || "No messages yet.";
  });
$("#fetch").onclick = async () => {
  let r = await fetch(
    "/admin/readme?repo=" + encodeURIComponent($("#repo").value),
  );
  if (!r.ok)
    return alert("Could not load README. Upload a Markdown file instead.");
  $("#review").value = (await r.json()).text;
};
