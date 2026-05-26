const STORAGE_KEY = "cotizador-pdf-multiseccion-contact-v1";
const BODY_LIMIT = 620;
const SECTION_BASE_HEIGHT = 130;
const ROW_HEIGHT = 28;
const PDF_PAGE_WIDTH = 816;
const PDF_PAGE_HEIGHT = 1056;

const defaults = {
  folio: "",
  date: "",
  attention: "",
  company: "",
  includeIva: true,
  notes: "",
  restrictions: "",
  address: "Presa del Márquez #718 Col. Lomas del Santuario. Chihuahua, Chih.",
  phone: "(614) 161 1865",
  email: "hola@feten.com.mx",
  sections: [
    {
      category: "",
      serviceCode: "01.",
      serviceTitle: "",
      description: "",
      items: [
        { qty: "0", concept: "", cost: 0 }
      ]
    }
  ]
};

let state = loadState();

const form = document.querySelector("#quoteForm");
const sectionsEditor = document.querySelector("#sectionsEditor");
const previewPages = document.querySelector("#previewPages");
const pageCountLabel = document.querySelector("#pageCountLabel");
const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2
});

const ASSET_SVG = {
  isotipo: `<?xml version="1.0" encoding="utf-8"?><svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 719.1 1080" xml:space="preserve"><path fill="#fff" d="M379.44,346.02c-1.95,0-3.88,0.09-5.82,0.12v18.61c1.92-0.2,3.85-0.36,5.82-0.36c69.6,0,108.53,102.21,111.77,266.94H29.7c-1.85,13.24-3.06,26.9-3.57,41h0.15c-0.21,5.12-0.33,10.29-0.33,15.54c0,177.99,142.56,336.2,333.13,336.2c189.11,0,285.12-105.95,305.48-194.94l-18.91-7.06c-32,93.23-139.65,128.55-215.29,111.6c-97.47-21.19-168.75-84.76-174.57-261.34h429.14C684.93,429.36,562.73,346.02,379.44,346.02z"/><polygon fill="#fff" points="466.68,17.31 465.27,16.88 265.98,177.82 265.98,247.13 466.68,161.78"/></svg>`,
  watermark: `<?xml version="1.0" encoding="utf-8"?><svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" xml:space="preserve"><g><path fill="#f3f3f3" d="M1286.03,439.77c-1.09,0-2.17,0.05-3.26,0.07v10.75c1.08-0.11,2.16-0.21,3.26-0.21c39.03,0,60.86,59.02,62.67,154.14h-258.77c-1.03,7.65-1.72,15.53-2,23.67h0.09c-0.12,2.96-0.19,5.94-0.19,8.97c0,102.77,79.93,194.13,186.79,194.13c106.04,0,159.87-61.18,171.29-112.56l-10.6-4.08c-17.94,53.83-78.3,74.23-120.72,64.44c-54.65-12.24-94.62-48.94-97.88-150.9h240.62C1457.33,487.89,1388.81,439.77,1286.03,439.77z"/><path fill="#f3f3f3" d="M632.03,439.77c-1.09,0-2.17,0.05-3.26,0.07v10.75c1.08-0.11,2.16-0.21,3.26-0.21c39.03,0,60.86,59.02,62.67,154.14H435.92c-1.03,7.65-1.72,15.53-2,23.67h0.09c-0.12,2.96-0.19,5.94-0.19,8.97c0,102.77,79.93,194.13,186.79,194.13c106.04,0,159.87-61.18,171.29-112.56l-10.6-4.08c-17.94,53.83-78.3,74.23-120.72,64.44c-54.65-12.24-94.62-48.94-97.88-150.9h240.62C803.32,487.89,734.8,439.77,632.03,439.77z"/><path fill="#f3f3f3" d="M233.33,273.39c0,0,225.94-3.26,239.8,150.9h10.6V249.71H18v23.67h186.78H233.33z"/><path fill="#f3f3f3" d="M255.36,515.61H65.3V712.2c0,55.46-12.24,101.14-47.3,101.14v10.6h261.01v-10.6c-17.13,0-74.23,0.82-74.23-95.43V540.09h50.57c0,0,106.64-4.06,118.27,83.6h10.6V432.01h-10.6C361.51,519.14,255.36,515.61,255.36,515.61z"/><path fill="#f3f3f3" d="M1040.37,772.55c-44.04,0-61.99-22.83-61.99-68.51l0-86.46v-13.07h-119.9v101.98c0,98.7,56.28,124.8,120.72,124.8c57.09,0,106.04-39.15,119.09-79.93l-8.97-4.9C1081.15,757.87,1064.02,772.55,1040.37,772.55z"/><polygon fill="#f3f3f3" points="1334.95,249.96 1334.16,249.71 1222.42,342.64 1222.42,382.67 1334.95,333.38"/><path fill="#f3f3f3" d="M1632.03,767.97h-123.76c-2.5,23.27-9.69,40.63-30.42,46.63v9.77h185.7v-9.77C1643.46,809.02,1635.23,792.33,1632.03,767.97z"/><path fill="#f3f3f3" d="M1869.61,728.27V564.56c0-97.73-53.75-123.79-118.09-123.79c-48.05,0-101.8,36.65-121.35,83.07v-83.07l-162.07,33.39v10.59c33.39,14.66,41.54,25.25,41.54,53.75v89.66h120.53v-79.07c5.7-25.25,33.39-49.68,58.64-49.68c39.91,0,61.08,25.25,61.08,68.42v160.44c0,41.54-1.63,77.37-32.57,86.33v9.77H1903v-9.77C1873.68,807.27,1869.61,773.06,1869.61,728.27z"/><polygon fill="#f3f3f3" points="1079.52,446.89 978.38,446.89 978.38,320.68 858.48,337.81 858.48,446.89 811.17,446.89 811.17,470.78 1079.52,470.78"/></g></svg>`
};

function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function withSvgViewBox(svg, viewBox) {
  return svg.replace(/viewBox="[^"]+"/, `viewBox="${viewBox}"`);
}

const ASSET_URI = {
  isotipo: svgToDataUri(ASSET_SVG.isotipo),
  watermark: svgToDataUri(withSvgViewBox(ASSET_SVG.watermark, "0 230 1920 620"))
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeState(value) {
  const base = clone(defaults);
  const incoming = value && typeof value === "object" ? value : {};
  const merged = { ...base, ...incoming };

  if (!Array.isArray(merged.sections)) {
    merged.sections = [
      {
        category: incoming.category || base.sections[0].category,
        serviceCode: incoming.serviceCode || base.sections[0].serviceCode,
        serviceTitle: incoming.serviceTitle || base.sections[0].serviceTitle,
        description: incoming.description || base.sections[0].description,
        items: Array.isArray(incoming.items) ? incoming.items : clone(base.sections[0].items)
      }
    ];
  }

  merged.sections = merged.sections.map((section) => ({
    category: section.category || base.sections[0].category,
    serviceCode: section.serviceCode || "",
    serviceTitle: section.serviceTitle || "",
    description: section.description || "",
    items: Array.isArray(section.items) && section.items.length
      ? section.items.map((item) => ({
          qty: item.qty || "",
          concept: item.concept || "",
          cost: Number(item.cost) || 0
        }))
      : [{ qty: "0", concept: "", cost: 0 }]
  }));

  return merged;
}

function loadState() {
  try {
    return normalizeState(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return clone(defaults);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatCurrency(value) {
  return money.format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function quoteTotals() {
  const subtotal = state.sections.reduce((sum, section) => sum + sectionSubtotal(section), 0);
  const iva = state.includeIva ? subtotal * 0.16 : 0;
  return { subtotal, iva, total: subtotal + iva };
}

function sectionSubtotal(section) {
  return section.items.reduce((sum, item) => sum + (Number(item.cost) || 0), 0);
}

function cleanFileName(value) {
  return String(value || "cotizacion")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 54);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"]/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;"
  })[char]);
}

function estimateLines(text, charsPerLine) {
  const textValue = String(text || "").trim();
  if (!textValue) return 1;
  return textValue.split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.trim().length / charsPerLine)), 0);
}

function setFormValues() {
  ["folio", "date", "attention", "company", "notes", "restrictions", "address", "phone", "email"].forEach((key) => {
    const field = form.elements[key];
    if (field) field.value = state[key] || "";
  });
}

function renderSectionsEditor() {
  sectionsEditor.innerHTML = "";
  state.sections.forEach((section, sectionIndex) => {
    const card = document.createElement("article");
    card.className = "service-card";
    card.innerHTML = `
      <header class="service-card-header">
        <h3>Servicio ${sectionIndex + 1}</h3>
        <div class="service-card-actions">
          <button class="secondary-button" type="button" data-action="duplicate-section" data-section="${sectionIndex}">Duplicar</button>
          <button class="danger-button" type="button" data-action="remove-section" data-section="${sectionIndex}">Eliminar</button>
        </div>
      </header>
      <label>Categoría <input data-section-field="category" data-section="${sectionIndex}" value="${escapeHtml(section.category)}"></label>
      <div class="grid code-title">
        <label>Clave <input data-section-field="serviceCode" data-section="${sectionIndex}" value="${escapeHtml(section.serviceCode)}"></label>
        <label>Título <input data-section-field="serviceTitle" data-section="${sectionIndex}" value="${escapeHtml(section.serviceTitle)}"></label>
      </div>
      <label>Descripción <textarea data-section-field="description" data-section="${sectionIndex}" rows="2">${escapeHtml(section.description)}</textarea></label>
      <div class="section-head">
        <h3>Conceptos</h3>
        <button class="secondary-button" type="button" data-action="add-item" data-section="${sectionIndex}">+ Concepto</button>
      </div>
      <div class="item-editor">
        <div class="item-header" aria-hidden="true">
          <span>Cantidad</span>
          <span>Concepto</span>
          <span>Costo</span>
          <span></span>
        </div>
        ${section.items.map((item, itemIndex) => `
          <div class="item-row">
            <input aria-label="Cantidad" placeholder="Cantidad" data-item-field="qty" data-section="${sectionIndex}" data-item="${itemIndex}" value="${escapeHtml(item.qty)}">
            <input aria-label="Concepto" placeholder="Concepto" data-item-field="concept" data-section="${sectionIndex}" data-item="${itemIndex}" value="${escapeHtml(item.concept)}">
            <input aria-label="Costo" placeholder="Costo" data-item-field="cost" data-section="${sectionIndex}" data-item="${itemIndex}" type="number" min="0" step="0.01" value="${Number(item.cost) || 0}">
            <button class="remove-item" type="button" data-action="remove-item" data-section="${sectionIndex}" data-item="${itemIndex}">x</button>
          </div>
        `).join("")}
      </div>
    `;
    sectionsEditor.appendChild(card);
  });

  if (state.sections.length === 1) {
    const removeButton = sectionsEditor.querySelector('[data-action="remove-section"]');
    if (removeButton) removeButton.disabled = true;
  }
}

function renderList(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");
}

function splitSection(section, sectionIndex) {
  const descriptionLines = estimateLines(section.description, 74);
  const baseHeight = SECTION_BASE_HEIGHT + Math.max(0, descriptionLines - 1) * 15;
  const maxRows = Math.max(1, Math.floor((BODY_LIMIT - baseHeight) / ROW_HEIGHT));
  const items = section.items.length ? section.items : [{ qty: "", concept: "", cost: 0 }];
  const blocks = [];

  for (let start = 0; start < items.length; start += maxRows) {
    const chunk = items.slice(start, start + maxRows);
    blocks.push({
      type: "section",
      sectionIndex,
      section,
      items: chunk,
      continued: start > 0,
      height: baseHeight + chunk.length * ROW_HEIGHT
    });
  }

  return blocks;
}

function finalBlockHeight() {
  const notesLines = String(state.notes || "")
    .split("\n")
    .filter(Boolean)
    .reduce((sum, note) => sum + estimateLines(note, 86), 0);
  const restrictionsLines = String(state.restrictions || "")
    .split("\n")
    .filter(Boolean).length;
  return 122 + notesLines * 13 + restrictionsLines * 12;
}

function paginate() {
  const blocks = state.sections.flatMap((section, index) => splitSection(section, index));
  const pages = [{ blocks: [], height: 0 }];

  blocks.forEach((block) => {
    let page = pages[pages.length - 1];
    if (page.height && page.height + block.height > BODY_LIMIT) {
      page = { blocks: [], height: 0 };
      pages.push(page);
    }
    page.blocks.push(block);
    page.height += block.height + 18;
  });

  const finalBlock = { type: "final", height: finalBlockHeight() };
  let page = pages[pages.length - 1];
  if (page.height && page.height + finalBlock.height > BODY_LIMIT) {
    page = { blocks: [], height: 0 };
    pages.push(page);
  }
  page.blocks.push(finalBlock);
  page.height += finalBlock.height;

  return pages;
}

function renderServiceBlock(block) {
  const section = block.section;
  const subtotal = sectionSubtotal(section);
  return `
    <section class="service-preview">
      <div class="service-head">
        <strong>${escapeHtml(section.category)}</strong>
        <strong>Costo</strong>
      </div>
      <div class="service-row">
        <strong>${escapeHtml(section.serviceCode)} ${escapeHtml(section.serviceTitle)}</strong>
        <span>${formatCurrency(subtotal)}</span>
      </div>
      <p class="description-line"><span>•</span><span>${escapeHtml(section.description)}</span></p>
      ${block.continued ? '<p class="continued-label">Continuación</p>' : ""}
      <table>
        <thead>
          <tr>
            <th>Cantidad:</th>
            <th>Concepto.</th>
            <th>Costo</th>
          </tr>
        </thead>
        <tbody>
          ${block.items.map((item) => `
            <tr>
              <td>${escapeHtml(item.qty)}</td>
              <td>${escapeHtml(item.concept)}</td>
              <td>${formatCurrency(item.cost)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </section>
  `;
}

function renderFinalBlock() {
  const total = quoteTotals();
  return `
    <section class="notes-preview">
      <strong>• NOTAS:</strong>
      <ul>${renderList(state.notes)}</ul>
    </section>
    <section class="totals-box">
      <div><span>Subtotal de iguala:</span><strong>${formatCurrency(total.subtotal)}</strong></div>
      <div class="iva-line"><span>IVA 16%:</span><strong>${formatCurrency(total.iva)}</strong></div>
      <div><span>Total de iguala:</span><strong>${formatCurrency(total.total)}</strong></div>
    </section>
    <section class="restrictions-preview">
      <strong>Restricciones generales:</strong>
      <ul>${renderList(state.restrictions)}</ul>
    </section>
  `;
}

function contactIcon(type) {
  const icons = {
    location: `
      <svg class="contact-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s6-5.2 6-11a6 6 0 0 0-12 0c0 5.8 6 11 6 11Z"></path>
        <circle cx="12" cy="10" r="2.2"></circle>
      </svg>
    `,
    whatsapp: `
      <svg class="contact-icon whatsapp-icon" viewBox="0 0 122 90" width="100" height="100" aria-hidden="true" focusable="false">
        <g transform="scale(2.9333333333)">
          <path fill="#fff" d="M30.667,14.939c0,8.25-6.74,14.938-15.056,14.938c-2.639,0-5.118-0.675-7.276-1.857L0,30.667l2.717-8.017
    c-1.37-2.25-2.159-4.892-2.159-7.712C0.559,6.688,7.297,0,15.613,0C23.928,0.002,30.667,6.689,30.667,14.939z M15.61,2.382
    c-6.979,0-12.656,5.634-12.656,12.56c0,2.748,0.896,5.292,2.411,7.362l-1.58,4.663l4.862-1.545c2,1.312,4.393,2.076,6.963,2.076
    c6.979,0,12.658-5.633,12.658-12.559C28.27,8.016,22.59,2.382,15.61,2.382z M23.214,18.38c-0.094-0.151-0.34-0.243-0.708-0.427
    c-0.367-0.184-2.184-1.069-2.521-1.189c-0.34-0.123-0.586-0.185-0.832,0.182c-0.243,0.367-0.951,1.191-1.168,1.437
    c-0.215,0.245-0.43,0.276-0.799,0.095c-0.369-0.186-1.559-0.57-2.969-1.817c-1.097-0.972-1.838-2.169-2.052-2.536
    c-0.217-0.366-0.022-0.564,0.161-0.746c0.165-0.165,0.369-0.428,0.554-0.643c0.185-0.213,0.246-0.364,0.369-0.609
    c0.121-0.245,0.06-0.458-0.031-0.643c-0.092-0.184-0.829-1.984-1.138-2.717c-0.307-0.732-0.614-0.611-0.83-0.611
    c-0.215,0-0.461-0.03-0.707-0.03S9.897,8.215,9.56,8.582s-1.291,1.252-1.291,3.054c0,1.804,1.321,3.543,1.506,3.787
    c0.186,0.243,2.554,4.062,6.305,5.528c3.753,1.465,3.753,0.976,4.429,0.914c0.678-0.062,2.184-0.885,2.49-1.739
    C23.307,19.268,23.307,18.533,23.214,18.38z"></path>
        </g>
      </svg>
    `,
    mail: `
      <svg class="contact-icon" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="6.5" width="16" height="11" rx="1.8"></rect>
        <path d="m5 8 7 5 7-5"></path>
      </svg>
    `
  };
  return icons[type] || "";
}

function renderPage(page, index, totalPages) {
  return `
    <article class="quote-sheet">
      <img class="watermark-logo" src="${ASSET_URI.watermark}" alt="" aria-hidden="true">
      <header class="quote-header">
        <div class="title-lockup">
          <span class="rule"></span>
          <div>
            <p class="quote-title">COTIZACIÓN.</p>
            <p>${formatDate(state.date)}</p>
            <p><strong>Atención a:</strong> ${escapeHtml(state.attention)}</p>
            <p>${escapeHtml(state.company)}</p>
          </div>
        </div>
        <div class="logo-box" aria-label="Fetén"><img class="logo-symbol" src="${ASSET_URI.isotipo}" alt="" aria-hidden="true"></div>
      </header>
      <div class="page-body">
        ${page.blocks.map((block) => block.type === "section" ? renderServiceBlock(block) : renderFinalBlock()).join("")}
      </div>
      <p class="page-number"><strong>Pag:</strong> ${index + 1} De ${totalPages}.</p>
      <div class="contact-bar">
        <span class="contact-item">${contactIcon("location")}<span>${escapeHtml(state.address)}</span></span>
        <span class="contact-item">${contactIcon("whatsapp")}<span>${escapeHtml(state.phone)}</span></span>
        <span class="contact-item">${contactIcon("mail")}<span>${escapeHtml(state.email)}</span></span>
      </div>
    </article>
  `;
}

function updatePreview() {
  const total = quoteTotals();
  const pages = paginate();
  document.querySelectorAll('[data-preview="total"]').forEach((node) => {
    node.textContent = formatCurrency(total.total);
  });
  pageCountLabel.textContent = pages.length === 1 ? "Hoja tamaño carta" : `${pages.length} páginas tamaño carta`;
  previewPages.innerHTML = pages.map((page, index) => renderPage(page, index, pages.length)).join("");
}

function syncInput(event) {
  const input = event.target;
  const sectionIndex = Number(input.dataset.section);
  const itemIndex = Number(input.dataset.item);

  if (input.dataset.sectionField) {
    state.sections[sectionIndex][input.dataset.sectionField] = input.value;
  } else if (input.dataset.itemField) {
    state.sections[sectionIndex].items[itemIndex][input.dataset.itemField] =
      input.dataset.itemField === "cost" ? Number(input.value) : input.value;
  } else if (input.name) {
    state[input.name] = input.value;
  }

  saveState();
  updatePreview();
}

function duplicateSection(sectionIndex) {
  const copy = clone(state.sections[sectionIndex]);
  copy.serviceCode = nextServiceCode();
  state.sections.splice(sectionIndex + 1, 0, copy);
  renderSectionsEditor();
  updatePreview();
  saveState();
}

function nextServiceCode() {
  const next = state.sections.length + 1;
  return `${String(next).padStart(2, "0")}.`;
}

function addSection() {
  const section = clone(defaults.sections[0]);
  section.serviceCode = nextServiceCode();
  section.items = [{ qty: "0", concept: "", cost: 0 }];
  state.sections.push(section);
  renderSectionsEditor();
  updatePreview();
  saveState();
}

function removeSection(sectionIndex) {
  if (state.sections.length === 1) return;
  state.sections.splice(sectionIndex, 1);
  renderSectionsEditor();
  updatePreview();
  saveState();
}

function addItem(sectionIndex) {
  state.sections[sectionIndex].items.push({ qty: "0", concept: "", cost: 0 });
  renderSectionsEditor();
  updatePreview();
  saveState();
}

function removeItem(sectionIndex, itemIndex) {
  const items = state.sections[sectionIndex].items;
  items.splice(itemIndex, 1);
  if (!items.length) items.push({ qty: "0", concept: "", cost: 0 });
  renderSectionsEditor();
  updatePreview();
  saveState();
}

function resetQuote() {
  state = clone(defaults);
  saveState();
  setFormValues();
  renderSectionsEditor();
  updatePreview();
}

// ─── PDF export: captura el HTML renderizado tal como se ve ───────────────────

async function downloadPdf() {
  const sheets = document.querySelectorAll(".quote-sheet");
  if (!sheets.length) return;

  const btn = document.querySelector("#downloadPdf");
  btn.disabled = true;
  btn.textContent = "Generando…";
  let restoreBrandImages = () => {};

  try {
    await waitForSheetImages(sheets);
    restoreBrandImages = await rasterizeBrandImagesForPdf(sheets);
    const { jsPDF } = window.jspdf;
    // Tamaño carta en px a 96 dpi: 816 × 1056
    const pdf = new jsPDF({
      unit: "px",
      format: [PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT],
      hotfixes: ["px_scaling"]
    });

    for (let i = 0; i < sheets.length; i++) {
      const sheetRect = sheets[i].getBoundingClientRect();
      const captureWidth = Math.max(PDF_PAGE_WIDTH, Math.ceil(sheets[i].scrollWidth), Math.ceil(sheetRect.width));
      const captureHeight = Math.max(PDF_PAGE_HEIGHT, Math.ceil(sheets[i].scrollHeight), Math.ceil(sheetRect.height));
      const canvas = await html2canvas(sheets[i], {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        width: captureWidth,
        height: captureHeight,
        windowWidth: 1400,
        windowHeight: captureHeight
      });

      const imgData = canvas.toDataURL("image/png");
      if (i > 0) pdf.addPage([PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT], "p");
      pdf.addImage(imgData, "PNG", 0, 0, PDF_PAGE_WIDTH, PDF_PAGE_HEIGHT);
    }

    const date = state.date || new Date().toISOString().slice(0, 10);
    pdf.save(`COT_${cleanFileName(state.company)}_${date}.pdf`);
  } catch (err) {
    console.error("Error generando PDF:", err);
    alert("Ocurrió un error al generar el PDF. Revisa la consola para más detalles.");
  } finally {
    restoreBrandImages();
    btn.disabled = false;
    btn.textContent = "Descargar PDF";
  }
}

function loadImageSource(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function svgRatioFromDataUri(src) {
  if (!src.startsWith("data:image/svg+xml")) return 0;

  const [, encodedSvg = ""] = src.split(",");
  const svg = decodeURIComponent(encodedSvg);
  const match = svg.match(/viewBox=["']\s*-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s*["']/);
  if (!match) return 0;

  const width = Number(match[1]);
  const height = Number(match[2]);
  return width > 0 && height > 0 ? width / height : 0;
}

function renderedImageSize(image) {
  const styles = getComputedStyle(image);
  const width = Number.parseFloat(styles.width) || image.offsetWidth || image.naturalWidth || 1;
  const height = Number.parseFloat(styles.height) || image.offsetHeight || image.naturalHeight || 1;
  return { width, height };
}

async function rasterizeImageForPdf(image, multiplier = 3) {
  const src = image.getAttribute("src");
  const source = await loadImageSource(src);
  const { width, height } = renderedImageSize(image);
  const sourceRatio = svgRatioFromDataUri(src) || source.naturalWidth / source.naturalHeight || width / height;
  const boxRatio = width / height;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(width * multiplier));
  canvas.height = Math.max(1, Math.ceil(height * multiplier));

  const ctx = canvas.getContext("2d");
  let drawWidth = canvas.width;
  let drawHeight = canvas.height;
  let drawX = 0;
  let drawY = 0;

  if (sourceRatio > boxRatio) {
    drawHeight = canvas.width / sourceRatio;
    drawY = (canvas.height - drawHeight) / 2;
  } else {
    drawWidth = canvas.height * sourceRatio;
    drawX = (canvas.width - drawWidth) / 2;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, drawX, drawY, drawWidth, drawHeight);
  return canvas.toDataURL("image/png");
}

async function rasterizeBrandImagesForPdf(sheets) {
  const images = [...sheets].flatMap((sheet) => [...sheet.querySelectorAll(".watermark-logo, .logo-symbol")]);
  const originals = images.map((image) => ({ image, src: image.getAttribute("src") }));

  await Promise.all(images.map(async (image) => {
    image.setAttribute("src", await rasterizeImageForPdf(image));
  }));
  await waitForSheetImages(sheets);

  return () => {
    originals.forEach(({ image, src }) => image.setAttribute("src", src));
  };
}

async function waitForSheetImages(sheets) {
  const images = [...sheets].flatMap((sheet) => [...sheet.querySelectorAll("img")]);
  await Promise.all(images.map(async (image) => {
    if (image.complete && image.naturalWidth > 0) return;
    if (image.decode) {
      try {
        await image.decode();
        return;
      } catch {
        // Fallback to load/error listeners below.
      }
    }
    await new Promise((resolve) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
    });
  }));
}

// ─── Event listeners ──────────────────────────────────────────────────────────

form.addEventListener("input", syncInput);
sectionsEditor.addEventListener("click", (event) => {
  const action = event.target.dataset.action;
  if (!action) return;
  const sectionIndex = Number(event.target.dataset.section);
  const itemIndex = Number(event.target.dataset.item);

  if (action === "duplicate-section") duplicateSection(sectionIndex);
  if (action === "remove-section") removeSection(sectionIndex);
  if (action === "add-item") addItem(sectionIndex);
  if (action === "remove-item") removeItem(sectionIndex, itemIndex);
});
document.querySelector("#addSection").addEventListener("click", addSection);
document.querySelector("#resetQuote").addEventListener("click", resetQuote);
document.querySelector("#downloadPdf").addEventListener("click", downloadPdf);

setFormValues();
renderSectionsEditor();
updatePreview();
