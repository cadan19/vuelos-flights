import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const SITE_MODE = (process.env.SITE_MODE || "vuelos").toLowerCase(); // 'hub' | 'sustainable' | 'vuelos'
const DIST_DIR = path.join(process.cwd(), "dist");

const SITE_CFG = {
  hub: {
    siteCode: "scope3cat6_org",
    domain: "https://scope3cat6.org",
    brand: "Scope 3 Cat 6",
    tagline: "Independent Corporate Aviation Emissions & Methodology Reconciliation Observatory",
    title: "Scope 3 Category 6 | ISO 14083, UK DESNZ & ICAO ICEC Aviation Benchmark Suite",
    desc: "Institutional digest-only benchmark suite coordinating sustainable.flights (Global English corporate corridors) and vuelos.flights (Iberia & LATAM edition) with RFC 3161 TSA proofs, non-CO2 RF sensitivity, SAF mandate tracking, rail-first alternatives, and TMC/ESG corridor lookup API.",
    accent: "#0E7490",
    accentDark: "#155E75",
    mapCenter: [28, 8],
    mapZoom: 2,
    nav: [
      { label: "Suite Hub", href: "/" },
      { label: "sustainable.flights", href: "https://sustainable.flights/" },
      { label: "vuelos.flights", href: "https://vuelos.flights/" },
      { label: "TMC / ESG API", href: "#tmc-spec" },
      { label: "Audit Brief", href: "#audit-brief" },
      { label: "Inquiries & NDA", href: "#inquiry" },
      { label: "Legal & Privacy", href: "#legal" },
    ],
  },
  sustainable: {
    siteCode: "sustainable_flights",
    domain: "https://sustainable.flights",
    brand: "sustainable.flights",
    tagline: "Global Corporate Aviation Corridor Ledger — ISO 14083 · UK DESNZ · ICAO ICEC",
    title: "sustainable.flights | Global Scope 3 Category 6 Corridor Reconciliation Ledger",
    desc: "Cryptographically chained corporate aviation ledger tracking global business corridors across Europe/UK, Transatlantic, North America, APAC, MENA, and Africa with ISO 14083 WTW, UK DESNZ WTW/TTW, ICAO ICEC variance, EU ETS non-CO2 RF, SAF mandates, and rail-first alternatives.",
    accent: "#0284C7",
    accentDark: "#0369A1",
    mapCenter: [26, 10],
    mapZoom: 2,
    nav: [
      { label: "Map & Ledger", href: "#ledger" },
      { label: "Scope 3 Cat 6 Hub", href: "https://scope3cat6.org/" },
      { label: "vuelos.flights", href: "https://vuelos.flights/" },
      { label: "TMC / ESG API", href: "#tmc-spec" },
      { label: "Inquiries & NDA", href: "#inquiry" },
      { label: "RSS Feed", href: "/feed.xml" },
      { label: "GitHub", href: "https://github.com/cadan19/scope3cat6-org" },
    ],
  },
  vuelos: {
    siteCode: "vuelos_flights",
    domain: "https://vuelos.flights",
    brand: "vuelos.flights",
    tagline: "Registro de Corredores Aéreos Corporativos — Iberia & Latinoamérica",
    title: "vuelos.flights | Reconciliación Scope 3 Cat 6 Iberia & LATAM (ES | EN | PT)",
    desc: "Registro criptográfico independiente para corredores corporativos de Iberia (AVE, Iryo, Ouigo), Iberia–LATAM transatlántico e intra-LATAM bajo ReFuelEU Aviation (UE 2023/2405), Ley de Combustible del Futuro (Brasil), ICAO CORSIA e ISO 14083.",
    accent: "#0F766E",
    accentDark: "#115E59",
    mapCenter: [12, -38],
    mapZoom: 3,
    nav: [
      { key: "nav_ledger", label: "Mapa y Registro", href: "#ledger" },
      { key: "nav_hub", label: "Hub Scope 3 Cat 6", href: "https://scope3cat6.org/" },
      { key: "nav_global", label: "sustainable.flights", href: "https://sustainable.flights/" },
      { key: "nav_api", label: "API TMC / ESG", href: "#tmc-spec" },
      { key: "nav_inquiry", label: "Consultas y NDA", href: "#inquiry" },
      { key: "nav_rss", label: "RSS", href: "/feed.xml" },
      { key: "nav_gh", label: "GitHub", href: "https://github.com/cadan19/vuelos-flights" },
    ],
  },
};

const cfg = SITE_CFG[SITE_MODE] || SITE_CFG.hub;
const BUILD_ORIGIN = (process.env.S3C6_BUILD_ORIGIN || "https://s3c6-proxy.ops-64b.workers.dev").replace(/\/+$/, "");
const TODAY = new Date().toISOString().slice(0, 10);

const VUELOS_I18N = {
  es: {
    title: "vuelos.flights | Reconciliación Scope 3 Cat 6 Iberia & LATAM (ES | EN | PT)",
    nav_ledger: "Mapa y Registro",
    nav_hub: "Hub Scope 3 Cat 6",
    nav_global: "sustainable.flights",
    nav_api: "API TMC / ESG",
    nav_inquiry: "Consultas y NDA",
    nav_rss: "RSS",
    nav_gh: "GitHub",
    eyebrow: "EDICIÓN 02 · IBERIA Y LATINOAMÉRICA (ES | EN | PT)",
    hero_h1: "Registro de Corredores Aéreos Corporativos — Iberia & Latinoamérica",
    hero_sub: "Registro criptográfico independiente para corredores corporativos de Iberia (AVE, Iryo, Ouigo), Iberia–LATAM transatlántico e intra-LATAM bajo ReFuelEU Aviation (UE 2023/2405), Ley de Combustible del Futuro (Brasil), ICAO CORSIA e ISO 14083.",
    kpi_corridors: "Corredores Activos",
    kpi_corridors_sub: "Alcance público solo-digest",
    kpi_tsa: "Verificados RFC 3161",
    kpi_tsa_sub: "Sellos TSA externos",
    kpi_saf: "Mandato SAF",
    kpi_saf_sub: "ReFuelEU / UK / BR",
    kpi_rail: "Tren Prioritario",
    kpi_rail_sub: "Alta velocidad centro a centro",
    map_title: "Huella de Corredores Iberia y LATAM",
    lg_vh: "Muy alto no-CO₂",
    lg_h: "Alto no-CO₂",
    lg_m: "Moderado",
    lg_r: "Tren prioritario",
    search_ph: "Buscar corredor, ciudad, normativa o tren...",
    opt_all_regions: "Todas las regiones",
    opt_all_nonco2: "Todas las bandas no-CO₂",
    opt_vh: "Muy alto",
    opt_h: "Alto",
    opt_m: "Moderado",
    opt_l: "Bajo",
    opt_all_modes: "Todos los modos",
    opt_rail_only: "Solo tren prioritario",
    th_corridor: "Corredor y Región",
    th_dist: "Distancia",
    th_factors: "ISO 14083 / DESNZ (WTW·TTW) / ICAO",
    th_rf_saf: "No-CO₂ RF y SAF",
    th_rail: "Alternativa Ferroviaria",
    th_hash: "Hash y RFC 3161",
    btn_show_all: "Mostrar los {n} corredores",
    btn_show_top25: "Mostrar top 25 corredores",
    btn_json: "Feed JSON",
    btn_openapi: "OpenAPI 3.1",
    tmc_eyebrow: "INTEGRACIÓN CORPORATIVA · TMC, GASTOS Y ESG",
    tmc_h2: "Especificación de Integración TMC, Expense & ESG",
    tmc_lead: "Consulta directa por ruta IATA para SAP Concur, Navan, TravelPerk, Amex GBT, Workiva y Watershed mediante /api/v1/corridor-lookup.json con multiplicadores de cabina estándar (1.0× / 1.6× / 2.9× / 4.0×), alcance WTW/TTW, sensibilidad no-CO₂ RF, mandato SAF y alternativa ferroviaria.",
    tmc_b1_t: "Multiplicadores de Cabina",
    tmc_b1_p: "Economy 1.0× · Premium Economy 1.6× · Business 2.9× · First 4.0× calculados sobre ISO 14083:2023 (WTW), más factor Business observado por ruta.",
    tmc_b2_t: "TMC y Plataformas de Gastos",
    tmc_b2_p: "Compatible con SAP Concur, Navan, TravelPerk y Amex GBT mediante ?pair=MAD-GRU o ?origin=AMS&dest=JFK (resuelve dirección exacta o inversa).",
    tmc_b3_t: "Reporting ESG y Auditoría",
    tmc_b3_p: "Listo para Workiva y Watershed: incluye dispersión entre modelos (%), bandas EU ETS no-CO₂ MRV, SHA-256 y número de serie RFC 3161 TSA.",
    inq_eyebrow: "MESA INSTITUCIONAL · RECEPCIÓN SIN RASTREO",
    inq_h2: "Consultas, Acceso al Data Room y Sugerencia de Fuentes",
    inq_lead: "Envíe solicitudes de acceso API institucional, inspecciones NDA del data room, verificaciones de auditoría o sugerencias de corredores a info@scope3cat6.org o mediante el siguiente formulario.",
    inq_type_lbl: "Tipo de Consulta / Asunto *",
    inq_opt1: "1. Acceso Institucional / API y Series Temporales",
    inq_opt2: "2. Data Room M&A e Inspección Vault NDA (s3c6-vault)",
    inq_opt3: "3. Consulta de Auditoría / Verificación Assurance",
    inq_opt4: "4. Sugerir Corredor o Fuente de Factor de Emisión",
    inq_opt5: "5. Reportar Enlace Roto o Corrección Técnica",
    inq_email_lbl: "Correo Electrónico Corporativo *",
    inq_org_lbl: "Organización *",
    inq_privacy: "Aviso de Privacidad Sin Rastreo: Los datos de contacto corporativos se utilizan únicamente para tramitar su NDA, acceso al data room o verificación institucional. Cero cookies, cero rastreadores analíticos.",
    inq_name_lbl: "Nombre de contacto (opcional)",
    inq_url_lbl: "URL de corredor / fuente (opcional)",
    inq_msg_lbl: "Mensaje *",
    inq_msg_ph: "Describa su consulta, par IATA, cita metodológica o alcance del data room...",
    inq_submit: "Enviar a info@scope3cat6.org",
    inq_direct: "Correo directo: info@scope3cat6.org",
    leg1_h: "Límite Solo-Digest y Derechos de Autor",
    leg1_p: "Este observatorio publica únicamente metadatos factuales de rutas, distancias ortodrómicas, reconciliaciones de factores (ISO 14083:2023, UK DESNZ/DEFRA, ICAO ICEC), mandatos SAF, resúmenes SHA-256 y sellos RFC 3161. No se republica información propietaria de aerolíneas ni bases de datos de pago.",
    leg2_h: "Vault Privado NDA (s3c6-vault)",
    leg2_p: "Los endpoints públicos aplican estrictamente public_scope: \"latest_attestation_only\". El historial multianual append-only (prev_hash → row_hash) y las instantáneas en s3c6-vault están disponibles exclusivamente bajo acuerdo NDA o adquisición institucional.",
    leg3_h: "Sin Asesoramiento Legal ni Opinión de Auditoría",
    leg3_p: "Los datos apoyan el benchmarking corporativo Scope 3 Categoría 6 bajo CSRD ESRS E1, ISSB S2, EU ETS no-CO₂ MRV, ReFuelEU Aviation (UE 2023/2405), UK SAF Mandate, Ley de Combustible del Futuro (Brasil) e ICAO CORSIA. No sustituyen auditorías externas acreditadas.",
    leg4_h: "Privacidad Zero-Tracking y RGPD",
    leg4_p: "Este sitio instala cero cookies, ejecuta cero rastreadores y no almacena direcciones IP. Los mapas se cargan estáticamente desde Esri World Dark Gray (server.arcgisonline.com) con respaldo OpenStreetMap sin cookies de rastreo. Contacto: info@scope3cat6.org.",
    footer_copy: "© 2026 Observatorio Scope 3 Categoría 6 · Edición Pública Solo-Digest",
  },
  en: {
    title: "vuelos.flights | Iberia & LATAM Scope 3 Cat 6 Reconciliation & Rail-First Ledger",
    nav_ledger: "Map & Ledger",
    nav_hub: "Scope 3 Cat 6 Hub",
    nav_global: "sustainable.flights",
    nav_api: "TMC / ESG API",
    nav_inquiry: "Inquiries & NDA",
    nav_rss: "RSS Feed",
    nav_gh: "GitHub",
    eyebrow: "OUTLET 02 · IBERIA & LATAM EDITION (ES | EN | PT)",
    hero_h1: "Iberia & LATAM Corporate Aviation Corridor Ledger",
    hero_sub: "Independent cryptographic ledger specialized in Iberia domestic HSR (AVE, Iryo, Ouigo), Iberia–LATAM transatlantic, and intra-LATAM corridors under ReFuelEU Aviation (EU 2023/2405), Brazil Fuel of the Future, ICAO CORSIA, and ISO 14083.",
    kpi_corridors: "Active Corridors",
    kpi_corridors_sub: "Digest-only public scope",
    kpi_tsa: "RFC 3161 Verified",
    kpi_tsa_sub: "External TSA proofs",
    kpi_saf: "SAF Mandated",
    kpi_saf_sub: "ReFuelEU / UK / BR",
    kpi_rail: "Rail-First Viable",
    kpi_rail_sub: "City-center HSR flagged",
    map_title: "Iberia & LATAM Corridor Footprint",
    lg_vh: "Very High Non-CO₂",
    lg_h: "High Non-CO₂",
    lg_m: "Moderate",
    lg_r: "Rail-First Viable",
    search_ph: "Search corridor, city, regulatory trigger, rail...",
    opt_all_regions: "All Regions",
    opt_all_nonco2: "All Non-CO₂ Bands",
    opt_vh: "Very High",
    opt_h: "High",
    opt_m: "Moderate",
    opt_l: "Low",
    opt_all_modes: "All Modes",
    opt_rail_only: "Rail-First Only",
    th_corridor: "Corridor & Region",
    th_dist: "Distance",
    th_factors: "ISO 14083 / DESNZ (WTW·TTW) / ICAO",
    th_rf_saf: "Non-CO₂ RF & SAF",
    th_rail: "Rail-First Alternative",
    th_hash: "Hash & RFC 3161",
    btn_show_all: "Show all {n} corridors",
    btn_show_top25: "Show top 25 corridors",
    btn_json: "JSON Feed",
    btn_openapi: "OpenAPI 3.1",
    tmc_eyebrow: "CORPORATE INTEGRATION · TMC, EXPENSE & ESG",
    tmc_h2: "TMC, Expense & ESG Integration Spec",
    tmc_lead: "Direct IATA route lookup for SAP Concur, Navan, TravelPerk, Amex GBT, Workiva, and Watershed via /api/v1/corridor-lookup.json with standard cabin multipliers (1.0× / 1.6× / 2.9× / 4.0×), WTW/TTW scope, non-CO₂ RF sensitivity, SAF mandate, and rail-first alternatives.",
    tmc_b1_t: "Cabin Multipliers",
    tmc_b1_p: "Economy 1.0× · Premium Economy 1.6× · Business 2.9× · First 4.0× computed over ISO 14083:2023 (WTW), plus corridor-observed business factor.",
    tmc_b2_t: "TMC & Expense Platforms",
    tmc_b2_p: "Built for SAP Concur, Navan, TravelPerk, and Amex GBT using ?pair=MAD-GRU or ?origin=AMS&dest=JFK (resolves exact or reverse direction).",
    tmc_b3_t: "ESG Reporting & Audit",
    tmc_b3_p: "Ready for Workiva and Watershed: includes cross-model variance (%), EU ETS non-CO₂ MRV bands, SHA-256 digests, and RFC 3161 TSA serials.",
    inq_eyebrow: "INSTITUTIONAL DESK · ZERO-TRACKING INTAKE",
    inq_h2: "Inquiries, Data Room Access & Source Suggestions",
    inq_lead: "Direct institutional API licensing, M&A dataroom inspections, auditor assurance inquiries, or corridor suggestions to info@scope3cat6.org or via the form below.",
    inq_type_lbl: "Inquiry Type / Subject *",
    inq_opt1: "1. Institutional / Enterprise Data Access (API & Time-Series)",
    inq_opt2: "2. M&A Data Room & NDA Vault Inspection (s3c6-vault)",
    inq_opt3: "3. Auditor / Assurance Verification Inquiry",
    inq_opt4: "4. Suggest Corridor / Emission Factor Source",
    inq_opt5: "5. Report Broken Link / Technical Correction",
    inq_email_lbl: "Business Email Address *",
    inq_org_lbl: "Organization *",
    inq_privacy: "Zero-Tracking Privacy Notice: Business contact details are used solely to process your requested NDA, dataroom inspection, or institutional verification. Zero cookies, zero analytics trackers.",
    inq_name_lbl: "Contact Name (optional)",
    inq_url_lbl: "Corridor / Source URL (optional)",
    inq_msg_lbl: "Message *",
    inq_msg_ph: "Describe your inquiry, IATA pair, methodology citation, or dataroom scope...",
    inq_submit: "Submit to info@scope3cat6.org",
    inq_direct: "Direct email: info@scope3cat6.org",
    leg1_h: "Digest-Only & Copyright Boundary",
    leg1_p: "This observatory publishes factual route metadata, great-circle distances, emission-factor reconciliations (ISO 14083:2023, UK DESNZ/DEFRA, ICAO ICEC), SAF mandates, SHA-256 digests, and RFC 3161 timestamps only.",
    leg2_h: "NDA-Only Private Vault (s3c6-vault)",
    leg2_p: "Public endpoints enforce public_scope: \"latest_attestation_only\". Full multi-year append-only hash chains (prev_hash → row_hash) and s3c6-vault artifacts remain strictly NDA-only.",
    leg3_h: "No Assurance Opinion or Legal Advice",
    leg3_p: "Outputs support Scope 3 Category 6 benchmarking under CSRD ESRS E1, ISSB S2, EU ETS non-CO₂ MRV, ReFuelEU Aviation, UK SAF Mandate, Brazil Fuel of the Future, and ICAO CORSIA. They do not replace external assurance opinions.",
    leg4_h: "Zero-Tracking Privacy & GDPR",
    leg4_p: "Zero cookies, zero analytics trackers, zero visitor IP storage. Maps load statically from Esri World Dark Gray (server.arcgisonline.com) with OpenStreetMap fallback. Contact: info@scope3cat6.org.",
    footer_copy: "© 2026 Scope 3 Category 6 Observatory · Digest-Only Public Edition",
  },
  pt: {
    title: "vuelos.flights | Reconciliação Scope 3 Cat 6 Ibéria & LATAM (ES | EN | PT)",
    nav_ledger: "Mapa e Registo",
    nav_hub: "Hub Scope 3 Cat 6",
    nav_global: "sustainable.flights",
    nav_api: "API TMC / ESG",
    nav_inquiry: "Consultas e NDA",
    nav_rss: "RSS",
    nav_gh: "GitHub",
    eyebrow: "EDIÇÃO 02 · IBÉRIA E AMÉRICA LATINA (ES | EN | PT)",
    hero_h1: "Registo de Corredores Aéreos Corporativos — Ibéria & América Latina",
    hero_sub: "Registo criptográfico independente para corredores corporativos da Ibéria (AVE, Iryo, Ouigo), Ibéria–LATAM transatlântico e intra-LATAM sob ReFuelEU Aviation (UE 2023/2405), Lei do Combustível do Futuro (Brasil), ICAO CORSIA e ISO 14083.",
    kpi_corridors: "Corredores Ativos",
    kpi_corridors_sub: "Escopo público apenas-digest",
    kpi_tsa: "Verificados RFC 3161",
    kpi_tsa_sub: "Provas TSA externas",
    kpi_saf: "Mandato SAF",
    kpi_saf_sub: "ReFuelEU / UK / BR",
    kpi_rail: "Ferrovia Prioritária",
    kpi_rail_sub: "Alta velocidade centro a centro",
    map_title: "Mapa de Corredores Ibéria e LATAM",
    lg_vh: "Muito alto não-CO₂",
    lg_h: "Alto não-CO₂",
    lg_m: "Moderado",
    lg_r: "Ferrovia prioritária",
    search_ph: "Pesquisar corredor, cidade, regulação ou comboio...",
    opt_all_regions: "Todas as regiões",
    opt_all_nonco2: "Todas as bandas não-CO₂",
    opt_vh: "Muito alto",
    opt_h: "Alto",
    opt_m: "Moderado",
    opt_l: "Baixo",
    opt_all_modes: "Todos os modos",
    opt_rail_only: "Apenas ferrovia prioritária",
    th_corridor: "Corredor e Região",
    th_dist: "Distância",
    th_factors: "ISO 14083 / DESNZ (WTW·TTW) / ICAO",
    th_rf_saf: "Não-CO₂ RF e SAF",
    th_rail: "Alternativa Ferroviária",
    th_hash: "Hash e RFC 3161",
    btn_show_all: "Mostrar os {n} corredores",
    btn_show_top25: "Mostrar top 25 corredores",
    btn_json: "Feed JSON",
    btn_openapi: "OpenAPI 3.1",
    tmc_eyebrow: "INTEGRAÇÃO CORPORATIVA · TMC, DESPESAS E ESG",
    tmc_h2: "Especificação de Integração TMC, Expense & ESG",
    tmc_lead: "Consulta direta por rota IATA para SAP Concur, Navan, TravelPerk, Amex GBT, Workiva e Watershed via /api/v1/corridor-lookup.json com multiplicadores de cabine (1.0× / 1.6× / 2.9× / 4.0×), escopo WTW/TTW, sensibilidade não-CO₂ RF, mandato SAF e alternativa ferroviária.",
    tmc_b1_t: "Multiplicadores de Cabine",
    tmc_b1_p: "Economy 1.0× · Premium Economy 1.6× · Business 2.9× · First 4.0× calculados sobre ISO 14083:2023 (WTW), mais fator Business observado.",
    tmc_b2_t: "TMC e Despesas Corporativas",
    tmc_b2_p: "Compatível com SAP Concur, Navan, TravelPerk e Amex GBT usando ?pair=MAD-GRU ou ?origin=AMS&dest=JFK (direção exata ou inversa).",
    tmc_b3_t: "Relatório ESG e Auditoria",
    tmc_b3_p: "Pronto para Workiva e Watershed: dispersão entre modelos (%), bandas UE ETS não-CO₂ MRV, SHA-256 e série RFC 3161 TSA.",
    inq_eyebrow: "MESA INSTITUCIONAL · RECEÇÃO SEM RASTREAMENTO",
    inq_h2: "Consultas, Acesso ao Data Room e Sugestão de Fontes",
    inq_lead: "Envie pedidos de licença API institucional, inspeções NDA do data room, verificações de auditoria ou sugestões de corredores para info@scope3cat6.org ou através do formulário abaixo.",
    inq_type_lbl: "Tipo de Consulta / Assunto *",
    inq_opt1: "1. Acesso Institucional / API e Séries Temporais",
    inq_opt2: "2. Data Room M&A e Inspeção Vault NDA (s3c6-vault)",
    inq_opt3: "3. Consulta de Auditoria / Verificação Assurance",
    inq_opt4: "4. Sugerir Corredor ou Fonte de Fator de Emissão",
    inq_opt5: "5. Reportar Link Quebrado ou Correção Técnica",
    inq_email_lbl: "E-mail Corporativo *",
    inq_org_lbl: "Organização *",
    inq_privacy: "Aviso de Privacidade Sem Rastreamento: Os dados corporativos são utilizados apenas para processar o NDA, acesso ao data room ou verificação institucional. Zero cookies, zero rastreadores.",
    inq_name_lbl: "Nome de contacto (opcional)",
    inq_url_lbl: "URL do corredor / fonte (opcional)",
    inq_msg_lbl: "Mensagem *",
    inq_msg_ph: "Descreva a sua consulta, par IATA, referência metodológica ou escopo do data room...",
    inq_submit: "Enviar para info@scope3cat6.org",
    inq_direct: "E-mail direto: info@scope3cat6.org",
    leg1_h: "Limite Apenas-Digest e Direitos de Autor",
    leg1_p: "Este observatório publica apenas metadados factuais de rotas, distâncias, reconciliações de fatores (ISO 14083:2023, UK DESNZ/DEFRA, ICAO ICEC), mandatos SAF, digests SHA-256 e selos RFC 3161.",
    leg2_h: "Vault Privado NDA (s3c6-vault)",
    leg2_p: "Os endpoints públicos aplicam public_scope: \"latest_attestation_only\". Históricos plurianuais (prev_hash → row_hash) e s3c6-vault permanecem exclusivamente sob NDA.",
    leg3_h: "Sem Parecer de Auditoria ou Aconselhamento Legal",
    leg3_p: "Os dados apoiam benchmarking Scope 3 Categoria 6 sob CSRD ESRS E1, ISSB S2, UE ETS não-CO₂ MRV, ReFuelEU Aviation, UK SAF Mandate, Lei do Combustível do Futuro e ICAO CORSIA.",
    leg4_h: "Privacidade Zero-Tracking e RGPD",
    leg4_p: "Zero cookies, zero rastreadores analíticos, zero armazenamento de IP. Mapas estáticos via Esri World Dark Gray (server.arcgisonline.com) com fallback OpenStreetMap. Contacto: info@scope3cat6.org.",
    footer_copy: "© 2026 Observatório Scope 3 Categoria 6 · Edição Pública Apenas-Digest",
  },
};

function escHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escXml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function slugify(s) {
  const c = String(s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return c || "corridor";
}

function isCrossDomainHref(href) {
  if (!/^https?:\/\//i.test(String(href || ""))) return false;
  try {
    return new URL(href).origin !== new URL(cfg.domain).origin;
  } catch {
    return false;
  }
}

function linkAttrs(href) {
  return isCrossDomainHref(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
}

function linkArrow(href) {
  return isCrossDomainHref(href) ? ' <span class="ext-arrow" aria-hidden="true">↗</span>' : "";
}

function fmtNum(v, digits = 1) {
  const n = Number(v);
  return Number.isFinite(n) ? n.toFixed(digits) : "—";
}

function sensBadge(s) {
  const val = String(s || "moderate").toLowerCase();
  const cls = val === "very_high" ? "b-red" : val === "high" ? "b-amber" : val === "moderate" ? "b-blue" : "b-green";
  return `<span class="badge ${cls}">${escHtml(val.replace("_", " ").toUpperCase())}</span>`;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
  return res.json();
}

function writeFile(relPath, content) {
  const full = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function t(key) {
  return SITE_MODE === "vuelos" ? (VUELOS_I18N.es[key] || key) : key;
}

function renderHeader() {
  const navLinks = cfg.nav
    .map((n) => {
      const i18nAttr = n.key ? ` data-i18n="${escHtml(n.key)}"` : "";
      return `<a href="${escHtml(n.href)}"${linkAttrs(n.href)}><span${i18nAttr}>${escHtml(n.label)}</span>${linkArrow(n.href)}</a>`;
    })
    .join("");
  const langSwitcher = SITE_MODE === "vuelos"
    ? `<div class="lang-switch" role="group" aria-label="Idioma / Language / Idioma">
        <button type="button" class="lang-btn active" data-lang="es" aria-pressed="true">ES</button>
        <button type="button" class="lang-btn" data-lang="en" aria-pressed="false">EN</button>
        <button type="button" class="lang-btn" data-lang="pt" aria-pressed="false">PT</button>
      </div>`
    : "";
  return `
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/">
      <span class="brand-dot"></span>
      <span class="brand-name">${escHtml(cfg.brand)}</span>
    </a>
    <nav class="nav-links" aria-label="Primary navigation">${navLinks}${langSwitcher}</nav>
  </div>
</header>`;
}

function renderTmcSpecSection() {
  const isV = SITE_MODE === "vuelos";
  const a = (k) => (isV ? ` data-i18n="${k}"` : "");
  const samplePair = isV ? "MAD-GRU" : "AMS-JFK";
  return `
<section id="tmc-spec" class="wrap section-card">
  <div class="eyebrow"${a("tmc_eyebrow")}>${isV ? t("tmc_eyebrow") : "CORPORATE INTEGRATION · TMC, EXPENSE &amp; ESG"}</div>
  <h2${a("tmc_h2")}>${isV ? t("tmc_h2") : "TMC, Expense &amp; ESG Integration Spec"}</h2>
  <p class="section-lead"${a("tmc_lead")}>${isV ? t("tmc_lead") : 'Direct IATA route lookup for SAP Concur, Navan, TravelPerk, Amex GBT, Workiva, and Watershed via /api/v1/corridor-lookup.json with standard cabin multipliers (1.0× / 1.6× / 2.9× / 4.0×), WTW/TTW scope, non-CO₂ RF sensitivity, SAF mandate, and rail-first alternatives.'}</p>
  <div class="brief-grid" style="margin-bottom:14px">
    <div class="brief-item">
      <h4${a("tmc_b1_t")}>${isV ? t("tmc_b1_t") : "Cabin Multipliers"}</h4>
      <p${a("tmc_b1_p")}>${isV ? t("tmc_b1_p") : "Economy 1.0× · Premium Economy 1.6× · Business 2.9× · First 4.0× computed over ISO 14083:2023 (WTW), plus corridor-observed business factor."}</p>
    </div>
    <div class="brief-item">
      <h4${a("tmc_b2_t")}>${isV ? t("tmc_b2_t") : "TMC &amp; Expense Platforms"}</h4>
      <p${a("tmc_b2_p")}>${isV ? t("tmc_b2_p") : "Built for SAP Concur, Navan, TravelPerk, and Amex GBT using ?pair=MAD-GRU or ?origin=AMS&amp;dest=JFK (resolves exact or reverse direction)."}</p>
    </div>
    <div class="brief-item">
      <h4${a("tmc_b3_t")}>${isV ? t("tmc_b3_t") : "ESG Reporting &amp; Audit"}</h4>
      <p${a("tmc_b3_p")}>${isV ? t("tmc_b3_p") : "Ready for Workiva and Watershed: cross-model variance (%), EU ETS non-CO₂ MRV bands, SHA-256 digests, and RFC 3161 TSA serials."}</p>
    </div>
  </div>
  <pre class="code-box">curl -sS "${escHtml(cfg.domain)}/api/v1/corridor-lookup.json?pair=${samplePair}"
curl -sS "${escHtml(cfg.domain)}/api/v1/corridor-lookup.json?origin=AMS&amp;dest=JFK"
curl -sS "${escHtml(cfg.domain)}/api/v1/corridor-lookup.json?rail_first=1"</pre>
</section>`;
}

function renderInquiryAndLegal() {
  const isV = SITE_MODE === "vuelos";
  const a = (k) => (isV ? ` data-i18n="${k}"` : "");
  const ph = (k) => (isV ? ` data-i18n-placeholder="${k}"` : "");
  return `
<section id="inquiry" class="wrap section-card">
  <div class="eyebrow"${a("inq_eyebrow")}>${isV ? t("inq_eyebrow") : "INSTITUTIONAL DESK · ZERO-TRACKING INTAKE"}</div>
  <h2${a("inq_h2")}>${isV ? t("inq_h2") : "Inquiries, Data Room Access &amp; Source Suggestions"}</h2>
  <p class="section-lead"${a("inq_lead")}>${isV ? t("inq_lead") : 'Direct all institutional API licensing, M&amp;A dataroom inspections, auditor assurance inquiries, and corridor/factor suggestions to info@scope3cat6.org or via the structured form below.'}</p>
  <form id="inquiry-form" class="inq-form" novalidate>
    <div class="inq-grid">
      <label class="inq-field inq-full">
        <span${a("inq_type_lbl")}>${isV ? t("inq_type_lbl") : "Inquiry Type / Subject *"}</span>
        <select id="inq-type" name="inquiry_type" required>
          <option value="Institutional / Enterprise Data Access (API & Time-Series)"${a("inq_opt1")}>${isV ? t("inq_opt1") : "1. Institutional / Enterprise Data Access (API &amp; Time-Series)"}</option>
          <option value="M&A Data Room & NDA Vault Inspection"${a("inq_opt2")}>${isV ? t("inq_opt2") : "2. M&amp;A Data Room &amp; NDA Vault Inspection (s3c6-vault)"}</option>
          <option value="Auditor / Assurance Verification Inquiry"${a("inq_opt3")}>${isV ? t("inq_opt3") : "3. Auditor / Assurance Verification Inquiry"}</option>
          <option value="Suggest Corridor / Emission Factor Source"${a("inq_opt4")}>${isV ? t("inq_opt4") : "4. Suggest Corridor / Emission Factor Source"}</option>
          <option value="Report Broken Link / Technical Correction"${a("inq_opt5")}>${isV ? t("inq_opt5") : "5. Report Broken Link / Technical Correction"}</option>
        </select>
      </label>
      <div id="b2b-fields" class="inq-b2b inq-full">
        <div class="inq-grid-2">
          <label class="inq-field">
            <span${a("inq_email_lbl")}>${isV ? t("inq_email_lbl") : "Business Email Address *"}</span>
            <input id="inq-email" name="email" type="email" autocomplete="email" placeholder="assurance@organization.com" required />
          </label>
          <label class="inq-field">
            <span${a("inq_org_lbl")}>${isV ? t("inq_org_lbl") : "Organization *"}</span>
            <input id="inq-org" name="organization" type="text" autocomplete="organization" placeholder="Company, Audit Firm, or Acquirer" required />
          </label>
        </div>
        <p class="privacy-note"${a("inq_privacy")}>${isV ? t("inq_privacy") : "Zero-Tracking Privacy Notice: Business contact details are used solely to process your requested NDA, dataroom inspection, or institutional verification. Zero cookies, zero analytics trackers."}</p>
      </div>
      <label class="inq-field">
        <span${a("inq_name_lbl")}>${isV ? t("inq_name_lbl") : "Contact Name (optional)"}</span>
        <input id="inq-name" name="name" type="text" placeholder="Optional" />
      </label>
      <label class="inq-field">
        <span${a("inq_url_lbl")}>${isV ? t("inq_url_lbl") : "Corridor / Source URL (optional)"}</span>
        <input id="inq-url" name="url" type="url" placeholder="https://..." />
      </label>
      <label class="inq-field inq-full">
        <span${a("inq_msg_lbl")}>${isV ? t("inq_msg_lbl") : "Message *"}</span>
        <textarea id="inq-message" name="message" rows="4" required placeholder="${isV ? escHtml(t("inq_msg_ph")) : "Describe your inquiry, corridor pair, methodology citation, or dataroom scope..."}"${ph("inq_msg_ph")}></textarea>
      </label>
      <input type="text" name="website" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true" />
    </div>
    <div class="inq-actions">
      <button type="submit" class="btn-primary"${a("inq_submit")}>${isV ? t("inq_submit") : "Submit to info@scope3cat6.org"}</button>
      <a class="btn-ghost" href="mailto:info@scope3cat6.org"${a("inq_direct")}>${isV ? t("inq_direct") : "Direct email: info@scope3cat6.org"}</a>
      <span id="inq-status" role="status" aria-live="polite"></span>
    </div>
  </form>
</section>

<section id="legal" class="wrap section-card legal-grid">
  <div>
    <h3${a("leg1_h")}>${isV ? t("leg1_h") : "Digest-Only &amp; Copyright Boundary"}</h3>
    <p${a("leg1_p")}>${isV ? t("leg1_p") : "This observatory publishes factual route metadata, great-circle distances, emission-factor reconciliation outputs (ISO 14083:2023, UK DESNZ/DEFRA, ICAO ICEC), SAF mandate flags, SHA-256 digests, and RFC 3161 timestamps only."}</p>
  </div>
  <div>
    <h3${a("leg2_h")}>${isV ? t("leg2_h") : "NDA-Only Private Vault (s3c6-vault)"}</h3>
    <p${a("leg2_p")}>${isV ? t("leg2_p") : 'Public endpoints strictly enforce public_scope: "latest_attestation_only". Full multi-year append-only hash histories (prev_hash → row_hash) and raw snapshots inside s3c6-vault remain exclusively NDA-only.'}</p>
  </div>
  <div>
    <h3${a("leg3_h")}>${isV ? t("leg3_h") : "No Assurance Opinion or Legal Advice"}</h3>
    <p${a("leg3_p")}>${isV ? t("leg3_p") : "Outputs support corporate travel TPRM and Scope 3 Category 6 benchmarking under CSRD ESRS E1, ISSB S2, EU ETS non-CO₂ MRV, ReFuelEU Aviation (EU 2023/2405), UK SAF Mandate, Brazil Fuel of the Future, and ICAO CORSIA."}</p>
  </div>
  <div>
    <h3${a("leg4_h")}>${isV ? t("leg4_h") : "Zero-Tracking Privacy &amp; GDPR / AVG"}</h3>
    <p${a("leg4_p")}>${isV ? t("leg4_p") : "Zero cookies, zero client-side analytics trackers, and no visitor IP storage. Basemap tiles load statically from Esri World Dark Gray (server.arcgisonline.com) with OpenStreetMap fallback. Contact: info@scope3cat6.org."}</p>
  </div>
</section>

<footer class="site-footer">
  <div class="wrap footer-inner">
    <span${a("footer_copy")}>${isV ? t("footer_copy") : "© 2026 Scope 3 Category 6 Observatory · Digest-Only Public Edition"}</span>
    <span>Contact: <a href="mailto:info@scope3cat6.org">info@scope3cat6.org</a> · <a href="https://scope3cat6.org/"${linkAttrs("https://scope3cat6.org/")}>scope3cat6.org${linkArrow("https://scope3cat6.org/")}</a> · <a href="https://sustainable.flights/"${linkAttrs("https://sustainable.flights/")}>sustainable.flights${linkArrow("https://sustainable.flights/")}</a> · <a href="https://vuelos.flights/"${linkAttrs("https://vuelos.flights/")}>vuelos.flights${linkArrow("https://vuelos.flights/")}</a></span>
  </div>
</footer>`;
}

const SHARED_CSS = `
:root {
  --accent: ${cfg.accent};
  --accent-dark: ${cfg.accentDark};
  --bg: #0b1120;
  --surface: #111827;
  --surface-2: #0f172a;
  --border: #1e293b;
  --text: #e2e8f0;
  --muted: #94a3b8;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: var(--bg); color: var(--text); font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; line-height: 1.5; overflow-x: hidden; }
a { color: #38bdf8; text-decoration: none; }
a:hover { text-decoration: underline; }
code { background: #1e293b; padding: 1px 5px; border-radius: 4px; font-size: 0.88em; color: #bae6fd; }
.code-box { background: #090e17; border: 1px solid var(--border); border-radius: 8px; padding: 12px 14px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; color: #bae6fd; overflow-x: auto; margin: 0; white-space: pre; }
.wrap { width: 100%; max-width: 1280px; margin: 0 auto; padding: 0 20px; }
.ext-arrow { font-size: 0.82em; opacity: 0.8; }
.site-header { position: sticky; top: 0; z-index: 900; background: rgba(11,17,32,0.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); }
.header-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 60px; flex-wrap: wrap; padding-top: 8px; padding-bottom: 8px; }
.brand { display: inline-flex; align-items: center; gap: 9px; color: #f8fafc; font-weight: 700; font-size: 1.05rem; letter-spacing: -0.01em; }
.brand:hover { text-decoration: none; }
.brand-dot { width: 10px; height: 10px; border-radius: 999px; background: #22d3ee; box-shadow: 0 0 0 4px rgba(34,211,238,0.18); }
.nav-links { display: flex; align-items: center; gap: 13px; flex-wrap: wrap; font-size: 0.86rem; }
.nav-links a { color: #cbd5e1; white-space: nowrap; }
.nav-links a:hover { color: #38bdf8; text-decoration: none; }
.lang-switch { display: inline-flex; border: 1px solid var(--border); border-radius: 7px; overflow: hidden; margin-left: 4px; background: #0f172a; }
.lang-btn { background: transparent; color: #94a3b8; border: 0; padding: 4px 8px; font-size: 0.72rem; font-weight: 700; cursor: pointer; font-family: inherit; }
.lang-btn + .lang-btn { border-left: 1px solid var(--border); }
.lang-btn.active { background: var(--accent); color: #f8fafc; }
.lang-btn:hover:not(.active) { color: #f8fafc; background: #1e293b; }
.hero { padding: 34px 0 20px; }
.eyebrow { font-size: 0.72rem; letter-spacing: 0.12em; font-weight: 700; color: #38bdf8; text-transform: uppercase; margin-bottom: 8px; }
h1 { margin: 0 0 10px; font-size: clamp(1.65rem, 3.1vw, 2.4rem); line-height: 1.15; letter-spacing: -0.02em; color: #f8fafc; }
.hero-sub { color: var(--muted); max-width: 840px; margin: 0 0 18px; font-size: 0.98rem; }
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 12px; margin-bottom: 22px; }
.kpi-card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 13px 15px; }
.kpi-label { font-size: 0.73rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
.kpi-val { font-size: 1.5rem; font-weight: 700; color: #f8fafc; margin-top: 2px; }
.kpi-sub { font-size: 0.75rem; color: #64748b; margin-top: 2px; }
.outlet-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 16px; margin: 16px 0 24px; }
.outlet-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
.outlet-card h3 { margin: 0; font-size: 1.25rem; color: #f8fafc; }
.outlet-tag { display: inline-block; width: fit-content; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; padding: 3px 8px; border-radius: 999px; background: rgba(56,189,248,0.14); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.3); }
.btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; background: var(--accent); color: #f8fafc; border: 0; border-radius: 8px; padding: 10px 16px; font-weight: 600; font-size: 0.9rem; cursor: pointer; }
.btn-primary:hover { background: var(--accent-dark); text-decoration: none; }
.btn-ghost { display: inline-flex; align-items: center; justify-content: center; gap: 6px; background: transparent; color: #cbd5e1; border: 1px solid var(--border); border-radius: 8px; padding: 9px 14px; font-size: 0.88rem; cursor: pointer; }
.btn-ghost:hover { border-color: #38bdf8; color: #f8fafc; text-decoration: none; }
.section-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 22px; margin-bottom: 20px; }
.section-card h2 { margin: 0 0 8px; font-size: 1.3rem; color: #f8fafc; }
.section-lead { color: var(--muted); margin: 0 0 14px; font-size: 0.92rem; }
.brief-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
.brief-item { background: var(--surface-2); border: 1px solid var(--border); border-radius: 9px; padding: 14px; }
.brief-item h4 { margin: 0 0 6px; font-size: 0.94rem; color: #f8fafc; }
.brief-item p { margin: 0; font-size: 0.84rem; color: var(--muted); }
/* Map + LIVE DESK Ticker */
.map-shell { background: #090e17; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; margin-bottom: 18px; }
.map-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; background: #0d1520; border-bottom: 1px solid var(--border); flex-wrap: wrap; font-size: 0.82rem; color: #cbd5e1; }
.legend-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 0.76rem; color: var(--muted); }
.lg-dot { display: inline-block; width: 9px; height: 9px; border-radius: 999px; margin-right: 4px; vertical-align: middle; }
#s3-map { width: 100%; height: 390px; background: #090e17; }
.leaflet-container { background: #090e17 !important; font-family: inherit; }
.leaflet-control-zoom a { background: #0d1520 !important; color: #e2e8f0 !important; border-color: #1e293b !important; }
.leaflet-control-attribution { background: rgba(13,21,32,0.88) !important; color: #94a3b8 !important; }
.leaflet-control-attribution a { color: #7dd3fc !important; }
.leaflet-popup-content-wrapper, .leaflet-popup-tip { background: #0d1520 !important; color: #e2e8f0 !important; border: 1px solid #1e293b; }
.s3-osm-dark { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }
.ticker-bar { display: flex; align-items: stretch; background: #0d1520; border-top: 1px solid var(--border); height: 38px; overflow: hidden; width: 100%; }
.ticker-badge { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 7px; padding: 0 12px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.08em; color: #ecfeff; background: #0e7490; border-right: 1px solid #164e63; white-space: nowrap; z-index: 2; }
.live-dot { width: 7px; height: 7px; border-radius: 999px; background: #4ade80; box-shadow: 0 0 0 0 rgba(74,222,128,0.7); animation: s3pulse 2s infinite; }
@keyframes s3pulse { 0% { box-shadow: 0 0 0 0 rgba(74,222,128,0.65); } 70% { box-shadow: 0 0 0 6px rgba(74,222,128,0); } 100% { box-shadow: 0 0 0 0 rgba(74,222,128,0); } }
.ticker-viewport { flex: 1 1 auto; overflow: hidden; position: relative; display: flex; align-items: center; }
.ticker-track { display: flex; align-items: center; gap: 22px; width: max-content; white-space: nowrap; will-change: transform; animation: s3marquee 110s linear infinite; padding-left: 16px; }
.ticker-bar:hover .ticker-track, .ticker-bar:focus-within .ticker-track { animation-play-state: paused; }
@keyframes s3marquee { 0% { transform: translate3d(0,0,0); } 100% { transform: translate3d(-50%,0,0); } }
@media (prefers-reduced-motion: reduce) {
  .ticker-viewport { overflow-x: auto; }
  .ticker-track { animation: none !important; }
}
.ticker-item { background: transparent; border: 0; color: #cbd5e1; font-size: 0.78rem; cursor: pointer; padding: 4px 6px; border-radius: 5px; display: inline-flex; align-items: center; gap: 6px; font-family: inherit; }
.ticker-item:hover, .ticker-item:focus-visible { background: #1e293b; color: #38bdf8; outline: none; }
.t-code { font-weight: 700; color: #f8fafc; }
.t-hash { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.72rem; color: #7dd3fc; }
/* Filters & Table */
.filter-bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
.filter-bar input, .filter-bar select { background: var(--surface-2); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 8px 11px; font-size: 0.86rem; max-width: 100%; }
.filter-bar input { flex: 1 1 220px; }
.table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); }
table { width: 100%; border-collapse: collapse; min-width: 920px; font-size: 0.83rem; }
th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border); vertical-align: top; }
th { background: #0f172a; color: #94a3b8; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; position: sticky; top: 0; }
tr.extra-row { display: none; }
tr.row-highlight { animation: s3flash 4s ease-out; background: rgba(56,189,248,0.18) !important; outline: 2px solid #38bdf8; outline-offset: -2px; }
@keyframes s3flash { 0% { background: rgba(56,189,248,0.34); } 100% { background: rgba(56,189,248,0.06); } }
.badge { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 0.68rem; font-weight: 700; letter-spacing: 0.03em; white-space: nowrap; }
.b-green { background: rgba(34,197,94,0.16); color: #86efac; border: 1px solid rgba(34,197,94,0.3); }
.b-blue { background: rgba(56,189,248,0.16); color: #7dd3fc; border: 1px solid rgba(56,189,248,0.3); }
.b-amber { background: rgba(245,158,11,0.16); color: #fcd34d; border: 1px solid rgba(245,158,11,0.3); }
.b-red { background: rgba(239,68,68,0.16); color: #fca5a5; border: 1px solid rgba(239,68,68,0.3); }
.b-rail { background: rgba(20,184,166,0.16); color: #5eead4; border: 1px solid rgba(20,184,166,0.35); }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.76rem; color: #bae6fd; }
.muted { color: var(--muted); font-size: 0.77rem; }
.expand-wrap { display: flex; justify-content: center; margin-top: 12px; gap: 10px; flex-wrap: wrap; }
/* Inquiry form */
.inq-form { display: flex; flex-direction: column; gap: 12px; }
.inq-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.inq-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.inq-full { grid-column: 1 / -1; }
.inq-field { display: flex; flex-direction: column; gap: 5px; font-size: 0.84rem; color: #cbd5e1; }
.inq-field input, .inq-field select, .inq-field textarea { width: 100%; background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; padding: 9px 11px; color: #f8fafc; font-family: inherit; font-size: 0.9rem; }
.inq-b2b { background: rgba(14,116,144,0.1); border: 1px solid rgba(56,189,248,0.28); border-radius: 10px; padding: 14px; }
.privacy-note { margin: 10px 0 0; font-size: 0.78rem; color: #bae6fd; }
.inq-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.hp-field { position: absolute; left: -9999px; opacity: 0; height: 0; width: 0; }
.legal-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
.legal-grid h3 { margin: 0 0 6px; font-size: 0.95rem; color: #f8fafc; }
.legal-grid p { margin: 0; font-size: 0.8rem; color: var(--muted); }
.site-footer { border-top: 1px solid var(--border); padding: 20px 0 28px; margin-top: 24px; font-size: 0.8rem; color: var(--muted); }
.footer-inner { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.dossier-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; margin: 16px 0; }
.dossier-box { background: var(--surface-2); border: 1px solid var(--border); border-radius: 10px; padding: 14px; }
.dossier-box .label { font-size: 0.72rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; }
.dossier-box .val { font-size: 1.1rem; font-weight: 700; color: #f8fafc; margin-top: 4px; }
@media (max-width: 720px) {
  .inq-grid, .inq-grid-2 { grid-template-columns: 1fr; }
  #s3-map { height: 300px; }
  .wrap { padding: 0 14px; }
}
`;

const INQUIRY_JS = `
(function() {
  const form = document.getElementById('inquiry-form');
  const sel = document.getElementById('inq-type');
  const b2bBox = document.getElementById('b2b-fields');
  const emailEl = document.getElementById('inq-email');
  const orgEl = document.getElementById('inq-org');
  const statusEl = document.getElementById('inq-status');
  function syncB2B() {
    if (!sel || !b2bBox) return;
    const isBiz = /institutional|enterprise|m&a|data room|nda|vault|auditor|assurance|verification/i.test(sel.value);
    b2bBox.style.display = isBiz ? 'block' : 'none';
    if (emailEl) emailEl.required = isBiz;
    if (orgEl) orgEl.required = isBiz;
  }
  if (sel) { sel.addEventListener('change', syncB2B); syncB2B(); }
  if (form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      statusEl.textContent = 'Sending...';
      statusEl.style.color = '#7dd3fc';
      const fd = new FormData(form);
      const payload = {
        inquiry_type: fd.get('inquiry_type'),
        email: fd.get('email') || '',
        organization: fd.get('organization') || '',
        name: fd.get('name') || '',
        url: fd.get('url') || '',
        message: fd.get('message') || '',
        website: fd.get('website') || '',
        site_code: '${cfg.siteCode}'
      };
      try {
        const res = await fetch('/api/v1/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const j = await res.json().catch(() => ({}));
        if (res.ok && j.ok) {
          statusEl.textContent = j.queued ? 'Queued for async delivery to info@scope3cat6.org.' : 'Delivered to info@scope3cat6.org.';
          statusEl.style.color = '#86efac';
          form.reset();
          syncB2B();
        } else {
          statusEl.textContent = j.error || 'Please verify required fields or email info@scope3cat6.org.';
          statusEl.style.color = '#fca5a5';
        }
      } catch (err) {
        statusEl.textContent = 'Network issue — please email info@scope3cat6.org directly.';
        statusEl.style.color = '#fca5a5';
      }
    });
  }
})();
`;

function renderVuelosI18nJs(corridorCount) {
  if (SITE_MODE !== "vuelos") return "";
  return `
(function() {
  const I18N = ${JSON.stringify(VUELOS_I18N)};
  const TOTAL_ROWS = ${corridorCount};
  function applyLang(lang, pushUrl) {
    const code = (lang === 'en' || lang === 'pt') ? lang : 'es';
    const dict = I18N[code] || I18N.es;
    document.documentElement.lang = code;
    document.title = dict.title;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k].replace('{n}', String(TOTAL_ROWS));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const k = el.getAttribute('data-i18n-placeholder');
      if (dict[k]) el.setAttribute('placeholder', dict[k]);
    });
    const toggleBtn = document.getElementById('toggle-all-btn');
    if (toggleBtn) {
      const exp = toggleBtn.getAttribute('data-expanded') === '1';
      toggleBtn.textContent = (exp ? dict.btn_show_top25 : dict.btn_show_all).replace('{n}', String(TOTAL_ROWS));
    }
    document.querySelectorAll('.lang-btn').forEach((b) => {
      const active = b.getAttribute('data-lang') === code;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    window.__vuelosLangDict = dict;
    if (pushUrl) {
      const u = new URL(location.href);
      u.searchParams.set('lang', code);
      history.replaceState({}, '', u.pathname + u.search + u.hash);
    }
  }
  const qLang = (new URLSearchParams(location.search).get('lang') || 'es').toLowerCase();
  applyLang(qLang, false);
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLang(btn.getAttribute('data-lang'), true));
  });
})();
`;
}

function renderHubHtml(allFeed, sustFeed, vuelosFeed) {
  const corridors = allFeed.corridors || [];
  const tsaCount = corridors.filter((c) => c.tsa_verified).length;
  const railCount = corridors.filter((c) => c.rail_alternative_flag).length;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Scope 3 Category 6 Observatory",
    url: "https://scope3cat6.org",
    email: "info@scope3cat6.org",
    description: cfg.desc,
    sameAs: ["https://sustainable.flights", "https://vuelos.flights", "https://github.com/cadan19/scope3cat6-org"],
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escHtml(cfg.title)}</title>
<meta name="description" content="${escHtml(cfg.desc)}" />
<link rel="canonical" href="https://scope3cat6.org/" />
<link rel="alternate" type="application/rss+xml" title="Scope 3 Cat 6 Feed" href="/feed.xml" />
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>${SHARED_CSS}</style>
</head>
<body>
${renderHeader()}
<main>
  <section class="wrap hero">
    <div class="eyebrow">HUB #5 · CORPORATE AVIATION EMISSIONS BENCHMARK SUITE</div>
    <h1>Scope 3 Category 6 Reconciliation Observatory</h1>
    <p class="hero-sub">Independent, digest-only reference suite reconciling <strong>ISO 14083:2023 (WTW)</strong>, <strong>UK DESNZ/DEFRA (WTW &amp; TTW)</strong>, and <strong>ICAO ICEC</strong> emission factors across global and Iberia/LATAM business-travel corridors — with EU ETS non-CO₂ radiative forcing sensitivity, SAF mandate tracking, rail-first alternatives, TMC/ESG lookup API, and RFC 3161 TSA timestamps.</p>
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Attested Corridors</div><div class="kpi-val">${corridors.length}</div><div class="kpi-sub">Active unique IATA pairs</div></div>
      <div class="kpi-card"><div class="kpi-label">Global English Outlet</div><div class="kpi-val">${(sustFeed.corridors || []).length}</div><div class="kpi-sub">sustainable.flights</div></div>
      <div class="kpi-card"><div class="kpi-label">Iberia &amp; LATAM Outlet</div><div class="kpi-val">${(vuelosFeed.corridors || []).length}</div><div class="kpi-sub">vuelos.flights (ES | EN | PT)</div></div>
      <div class="kpi-card"><div class="kpi-label">RFC 3161 Verified</div><div class="kpi-val">${tsaCount}/${corridors.length}</div><div class="kpi-sub">FreeTSA / DigiCert proofs</div></div>
      <div class="kpi-card"><div class="kpi-label">Rail-First Flagged</div><div class="kpi-val">${railCount}</div><div class="kpi-sub">HSR city-center viable</div></div>
    </div>

    <div class="outlet-grid">
      <article class="outlet-card">
        <span class="outlet-tag">Outlet 01 · Global English Edition</span>
        <h3>sustainable.flights</h3>
        <p class="muted"><strong>${(sustFeed.corridors || []).length} corporate corridors</strong> spanning Europe/UK, Transatlantic, North America, APAC, Trans-Pacific, MENA, and Africa. Features Esri Dark Gray corridor map, <code>LIVE DESK</code> attestation ticker, ISO 14083 / DESNZ (WTW &amp; TTW) / ICAO variance, ReFuelEU / UK SAF / Singapore 2026 mandates, and Shinkansen/Eurostar/Acela rail-first benchmarks.</p>
        <div><a class="btn-primary" href="https://sustainable.flights/"${linkAttrs("https://sustainable.flights/")}>Open sustainable.flights${linkArrow("https://sustainable.flights/")}</a></div>
      </article>
      <article class="outlet-card">
        <span class="outlet-tag">Outlet 02 · Iberia &amp; LATAM (ES | EN | PT)</span>
        <h3>vuelos.flights</h3>
        <p class="muted"><strong>${(vuelosFeed.corridors || []).length} specialized corridors</strong> covering Iberia domestic HSR (AVE, Iryo, Ouigo), Iberia–Europe, Iberia–LATAM transatlantic, Intra-LATAM, and US–LATAM hubs — Spanish default with zero-cookie <strong>ES | EN | PT</strong> switcher.</p>
        <div><a class="btn-primary" href="https://vuelos.flights/"${linkAttrs("https://vuelos.flights/")}>Open vuelos.flights${linkArrow("https://vuelos.flights/")}</a></div>
      </article>
    </div>
  </section>

  ${renderTmcSpecSection()}

  <section id="audit-brief" class="wrap section-card">
    <div class="eyebrow">2027–2035 COMPLIANCE ROADMAP</div>
    <h2>Buyer &amp; Audit Brief (CSRD · ISSB · ISO 14083 · EU ETS Non-CO₂ MRV)</h2>
    <p class="section-lead">Why corporate procurement, sustainability controllers, and external assurance teams track Scope 3 Category 6 factor variance before locking annual disclosures.</p>
    <div class="brief-grid">
      <div class="brief-item"><h4>1. Multi-Model Factor Spread</h4><p>On identical IATA pairs, switching between ICAO ICEC, ISO 14083 WTW, and UK DESNZ/DEFRA WTW introduces a ~34.9% spread — sufficient to distort CSRD ESRS E1 and ISSB S2 year-on-year intensity targets if boundary scopes drift undocumented.</p></div>
      <div class="brief-item"><h4>2. EU ETS Non-CO₂ MRV Sensitivity</h4><p>Starting in 2025–2027 reporting cycles, EU ETS non-CO₂ monitoring highlights contrail cirrus and NOₓ forcing. Each corridor carries an explicit sensitivity band (<code>low</code>, <code>moderate</code>, <code>high</code>, <code>very_high</code>) and illustrative RF delta.</p></div>
      <div class="brief-item"><h4>3. Statutory SAF Mandates</h4><p>Corridors flag departure-leg obligations across ReFuelEU Aviation (EU 2023/2405: 2% → 6% by 2030), UK SAF Mandate (2% → 10%), Singapore 1% SAF 2026 levy, Japan GX 2030 targets, and Brazil's Fuel of the Future framework.</p></div>
      <div class="brief-item"><h4>4. Cryptographic Audit Readiness</h4><p>Every corridor record is hashed into an append-only PostgreSQL chain (<code>prev_hash → row_hash</code>) with external RFC 3161 TSA tokens. Public API serves <code>latest_attestation_only</code>; multi-year history remains NDA-only.</p></div>
    </div>
  </section>

  ${renderInquiryAndLegal()}
</main>
<script>${INQUIRY_JS}</script>
</body>
</html>`;
}

function renderOutletHtml(feed) {
  const corridors = feed.corridors || [];
  const tsaCount = corridors.filter((c) => c.tsa_verified).length;
  const railCount = corridors.filter((c) => c.rail_alternative_flag).length;
  const safCount = corridors.filter((c) => Number(c.saf_mandate_pct || 0) > 0).length;
  const isV = SITE_MODE === "vuelos";
  const a = (k) => (isV ? ` data-i18n="${k}"` : "");

  const rowsHtml = corridors
    .map((c, idx) => {
      const slug = slugify(c.corridor_id);
      const extraCls = idx >= 25 ? " extra-row" : "";
      const railBadge = c.rail_alternative_flag
        ? `<span class="badge b-rail">RAIL-FIRST</span><div class="muted">${escHtml(c.rail_time_comparison || c.modal_notes || "")}</div>`
        : `<span class="muted">${escHtml(c.modal_alternative === "conventional_rail" ? (c.rail_time_comparison || "Conventional rail") : (isV ? "Sin HSR viable" : "No viable HSR"))}</span>`;
      const safHtml = Number(c.saf_mandate_pct || 0) > 0
        ? `<span class="badge b-blue">${escHtml(fmtNum(c.saf_mandate_pct, 1))}% SAF</span>`
        : `<span class="muted">${escHtml(String(c.saf_availability || "limited").replaceAll("_", " "))}</span>`;
      return `<tr class="ledger-row${extraCls}" id="row-${escHtml(slug)}" data-corridor="${escHtml(c.corridor_id)}" data-region="${escHtml(c.region_cluster)}" data-nonco2="${escHtml(c.non_co2_sensitivity)}" data-rail="${c.rail_alternative_flag ? "1" : "0"}" data-search="${escHtml((c.corridor_id + " " + c.corridor_label + " " + c.region_cluster + " " + c.regulatory_trigger + " " + (c.rail_time_comparison || "")).toLowerCase())}">
        <td><a href="/d/${escHtml(slug)}/"><strong>${escHtml(c.corridor_id)}</strong></a><div>${escHtml(c.corridor_label)}</div><div class="muted">${escHtml(c.region_cluster)} · ${escHtml(c.route_type.replaceAll("_", " "))}</div></td>
        <td><strong>${escHtml(c.great_circle_km)} km</strong></td>
        <td><div>ISO 14083: <strong>${escHtml(fmtNum(c.co2_iso14083_kg))} kg</strong></div><div class="muted">DESNZ WTW: ${escHtml(fmtNum(c.co2_defra_kg))} · TTW: ${escHtml(fmtNum(c.co2_defra_ttw_kg))}</div><div class="muted">ICAO: ${escHtml(fmtNum(c.co2_icao_kg))} · Spread: <strong>${escHtml(fmtNum(c.factor_variance_pct))}%</strong></div></td>
        <td>${sensBadge(c.non_co2_sensitivity)} <span class="muted">+${escHtml(fmtNum(c.rf_impact_delta_pct, 0))}% RF</span><div style="margin-top:4px">${safHtml}</div></td>
        <td>${railBadge}</td>
        <td><div class="mono">${escHtml(String(c.row_hash_short || c.row_hash || "").slice(0, 12))}</div><div style="margin-top:3px"><span class="badge ${c.tsa_verified ? "b-green" : "b-amber"}">${c.tsa_verified ? "RFC 3161 OK" : "PENDING"}</span></div><div style="margin-top:4px"><a href="/d/${escHtml(slug)}/">Dossier →</a></div></td>
      </tr>`;
    })
    .join("");

  const tickerInner = corridors
    .map((c) => {
      const slug = slugify(c.corridor_id);
      return `<button type="button" class="ticker-item" data-target="${escHtml(slug)}"><span class="t-code">${escHtml(c.corridor_id)}</span><span>${escHtml(c.region_cluster)}</span><span>ISO ${escHtml(fmtNum(c.co2_iso14083_kg, 0))}kg</span><span class="t-hash">${escHtml(String(c.row_hash_short || c.row_hash || "").slice(0, 10))}</span></button>`;
    })
    .join("");

  const mapData = corridors.map((c) => ({
    id: c.corridor_id,
    slug: slugify(c.corridor_id),
    label: c.corridor_label,
    oLat: Number(c.origin_lat),
    oLon: Number(c.origin_lon),
    dLat: Number(c.dest_lat),
    dLon: Number(c.dest_lon),
    km: Number(c.great_circle_km),
    iso: Number(c.co2_iso14083_kg),
    defraWtw: Number(c.co2_defra_kg),
    defraTtw: Number(c.co2_defra_ttw_kg),
    icao: Number(c.co2_icao_kg),
    spread: Number(c.factor_variance_pct),
    nonCo2: c.non_co2_sensitivity,
    rf: Number(c.rf_impact_delta_pct),
    saf: Number(c.saf_mandate_pct || 0),
    rail: Boolean(c.rail_alternative_flag),
    railText: c.rail_time_comparison || c.modal_notes || "",
    hash: String(c.row_hash_short || c.row_hash || "").slice(0, 12),
    tsa: Boolean(c.tsa_verified),
  }));

  const regions = [...new Set(corridors.map((c) => c.region_cluster))].sort();
  const regionOpts = regions.map((r) => `<option value="${escHtml(r)}">${escHtml(r)}</option>`).join("");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: cfg.title,
    description: cfg.desc,
    url: `${cfg.domain}/`,
    inLanguage: isV ? ["es", "en", "pt"] : ["en"],
    creator: { "@type": "Organization", name: "Scope 3 Category 6 Observatory", email: "info@scope3cat6.org" },
    license: "https://creativecommons.org/licenses/by/4.0/",
    dateModified: TODAY,
  };

  return `<!doctype html>
<html lang="${isV ? "es" : "en"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escHtml(cfg.title)}</title>
<meta name="description" content="${escHtml(cfg.desc)}" />
<link rel="canonical" href="${escHtml(cfg.domain)}/" />
<link rel="alternate" type="application/rss+xml" title="${escHtml(cfg.brand)} Feed" href="/feed.xml" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="" />
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>${SHARED_CSS}</style>
</head>
<body>
${renderHeader()}
<main>
  <section class="wrap hero">
    <div class="eyebrow"${a("eyebrow")}>${isV ? t("eyebrow") : "OUTLET 01 · GLOBAL ENGLISH EDITION"}</div>
    <h1${a("hero_h1")}>${isV ? t("hero_h1") : escHtml(cfg.tagline)}</h1>
    <p class="hero-sub"${a("hero_sub")}>${isV ? t("hero_sub") : escHtml(cfg.desc)}</p>
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label"${a("kpi_corridors")}>${isV ? t("kpi_corridors") : "Active Corridors"}</div><div class="kpi-val">${corridors.length}</div><div class="kpi-sub"${a("kpi_corridors_sub")}>${isV ? t("kpi_corridors_sub") : "Digest-only public scope"}</div></div>
      <div class="kpi-card"><div class="kpi-label"${a("kpi_tsa")}>${isV ? t("kpi_tsa") : "RFC 3161 Verified"}</div><div class="kpi-val">${tsaCount}/${corridors.length}</div><div class="kpi-sub"${a("kpi_tsa_sub")}>${isV ? t("kpi_tsa_sub") : "External TSA proofs"}</div></div>
      <div class="kpi-card"><div class="kpi-label"${a("kpi_saf")}>${isV ? t("kpi_saf") : "SAF Mandated"}</div><div class="kpi-val">${safCount}</div><div class="kpi-sub"${a("kpi_saf_sub")}>${isV ? t("kpi_saf_sub") : "ReFuelEU / UK / SG / BR"}</div></div>
      <div class="kpi-card"><div class="kpi-label"${a("kpi_rail")}>${isV ? t("kpi_rail") : "Rail-First Viable"}</div><div class="kpi-val">${railCount}</div><div class="kpi-sub"${a("kpi_rail_sub")}>${isV ? t("kpi_rail_sub") : "City-center HSR flagged"}</div></div>
    </div>
  </section>

  <section id="ledger" class="wrap">
    <div class="map-shell">
      <div class="map-bar">
        <strong><span${a("map_title")}>${isV ? t("map_title") : "Global Corporate Corridor Footprint"}</span> (${corridors.length})</strong>
        <div class="legend-row">
          <span><i class="lg-dot" style="background:#ef4444"></i><span${a("lg_vh")}>${isV ? t("lg_vh") : "Very High Non-CO₂"}</span></span>
          <span><i class="lg-dot" style="background:#f59e0b"></i><span${a("lg_h")}>${isV ? t("lg_h") : "High Non-CO₂"}</span></span>
          <span><i class="lg-dot" style="background:#38bdf8"></i><span${a("lg_m")}>${isV ? t("lg_m") : "Moderate"}</span></span>
          <span><i class="lg-dot" style="background:#14b8a6"></i><span${a("lg_r")}>${isV ? t("lg_r") : "Rail-First Viable"}</span></span>
        </div>
      </div>
      <div id="s3-map" aria-label="Interactive aviation corridor map"></div>
      <div class="ticker-bar" aria-label="Live desk attested corridors ticker">
        <div class="ticker-badge"><span class="live-dot"></span>LIVE DESK</div>
        <div class="ticker-viewport">
          <div class="ticker-track" id="ticker-track">${tickerInner}${tickerInner}</div>
        </div>
      </div>
    </div>

    <div class="filter-bar">
      <input id="f-search" type="search" placeholder="${isV ? escHtml(t("search_ph")) : "Search corridor, city, regulatory trigger, rail..."}"${isV ? ' data-i18n-placeholder="search_ph"' : ""} />
      <select id="f-region"><option value=""${a("opt_all_regions")}>${isV ? t("opt_all_regions") : "All Regions"}</option>${regionOpts}</select>
      <select id="f-nonco2">
        <option value=""${a("opt_all_nonco2")}>${isV ? t("opt_all_nonco2") : "All Non-CO₂ Bands"}</option>
        <option value="very_high"${a("opt_vh")}>${isV ? t("opt_vh") : "Very High"}</option>
        <option value="high"${a("opt_h")}>${isV ? t("opt_h") : "High"}</option>
        <option value="moderate"${a("opt_m")}>${isV ? t("opt_m") : "Moderate"}</option>
        <option value="low"${a("opt_l")}>${isV ? t("opt_l") : "Low"}</option>
      </select>
      <select id="f-rail">
        <option value=""${a("opt_all_modes")}>${isV ? t("opt_all_modes") : "All Modes"}</option>
        <option value="1"${a("opt_rail_only")}>${isV ? t("opt_rail_only") : "Rail-First Only"}</option>
      </select>
    </div>

    <div class="table-wrap">
      <table id="ledgerTable">
        <thead>
          <tr>
            <th${a("th_corridor")}>${isV ? t("th_corridor") : "Corridor &amp; Region"}</th>
            <th${a("th_dist")}>${isV ? t("th_dist") : "Distance"}</th>
            <th${a("th_factors")}>${isV ? t("th_factors") : "ISO 14083 / DESNZ (WTW·TTW) / ICAO"}</th>
            <th${a("th_rf_saf")}>${isV ? t("th_rf_saf") : "Non-CO₂ RF &amp; SAF"}</th>
            <th${a("th_rail")}>${isV ? t("th_rail") : "Rail-First Alternative"}</th>
            <th${a("th_hash")}>${isV ? t("th_hash") : "Hash &amp; RFC 3161"}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="expand-wrap">
      <button type="button" id="toggle-all-btn" class="btn-ghost" data-expanded="0">${isV ? t("btn_show_all").replace("{n}", String(corridors.length)) : `Show all ${corridors.length} corridors`}</button>
      <a class="btn-ghost" href="/api/v1/corridors.json?site=${escHtml(cfg.siteCode)}"${a("btn_json")}>${isV ? t("btn_json") : "JSON Feed"}</a>
      <a class="btn-ghost" href="/openapi.json"${a("btn_openapi")}>${isV ? t("btn_openapi") : "OpenAPI 3.1"}</a>
    </div>
  </section>

  <div style="height:22px"></div>
  ${renderTmcSpecSection()}
  ${renderInquiryAndLegal()}
</main>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin=""></script>
<script>
const MAP_CORRIDORS = ${JSON.stringify(mapData)};
(function() {
  const map = L.map('s3-map', { center: ${JSON.stringify(cfg.mapCenter)}, zoom: ${cfg.mapZoom}, worldCopyJump: true });
  const esriBase = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16,
    attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
  }).addTo(map);
  const esriRef = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16,
    opacity: 0.72,
    pane: 'overlayPane'
  }).addTo(map);

  let tileErrors = 0;
  let osmActive = false;
  esriBase.on('tileerror', function() {
    tileErrors++;
    if (tileErrors >= 2 && !osmActive) {
      osmActive = true;
      map.removeLayer(esriBase);
      if (map.hasLayer(esriRef)) map.removeLayer(esriRef);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        className: 's3-osm-dark',
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);
    }
  });

  const colorFor = (c) => c.rail ? '#14b8a6' : (c.nonCo2 === 'very_high' ? '#ef4444' : c.nonCo2 === 'high' ? '#f59e0b' : '#38bdf8');
  const drawnAirports = new Set();
  MAP_CORRIDORS.forEach((c) => {
    const col = colorFor(c);
    const popupHtml = '<strong>' + c.id + '</strong> — ' + c.label + '<br/>' +
      'Dist: ' + c.km + ' km · ISO: ' + c.iso.toFixed(1) + ' kg<br/>' +
      'DESNZ WTW/TTW: ' + c.defraWtw.toFixed(1) + ' / ' + c.defraTtw.toFixed(1) + ' kg · ICAO: ' + c.icao.toFixed(1) + ' kg<br/>' +
      'Spread: ' + c.spread.toFixed(1) + '% · RF: +' + c.rf + '% (' + c.nonCo2 + ')<br/>' +
      (c.rail ? '<span style="color:#5eead4">Rail-First: ' + c.railText + '</span><br/>' : '') +
      'SHA: <code>' + c.hash + '</code> · ' + (c.tsa ? 'RFC 3161 OK' : 'Pending') +
      ' · <a href="/d/' + c.slug + '/">Dossier →</a>';
    L.polyline([[c.oLat, c.oLon], [c.dLat, c.dLon]], { color: col, weight: 1.4, opacity: 0.48 }).bindPopup(popupHtml).addTo(map);
    const ok = c.oLat + ',' + c.oLon;
    if (!drawnAirports.has(ok)) {
      drawnAirports.add(ok);
      L.circleMarker([c.oLat, c.oLon], { radius: 4, color: '#090e17', weight: 1, fillColor: '#7dd3fc', fillOpacity: 0.9 }).addTo(map);
    }
    const dk = c.dLat + ',' + c.dLon;
    if (!drawnAirports.has(dk)) {
      drawnAirports.add(dk);
      L.circleMarker([c.dLat, c.dLon], { radius: 4, color: '#090e17', weight: 1, fillColor: col, fillOpacity: 0.9 }).addTo(map);
    }
  });

  const track = document.getElementById('ticker-track');
  function syncTickerSpeed() {
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    const dur = Math.max(80, Math.min(140, Math.round(halfWidth / 40)));
    track.style.animationDuration = dur + 's';
  }
  syncTickerSpeed();
  window.addEventListener('resize', syncTickerSpeed);

  const rows = Array.from(document.querySelectorAll('#ledgerTable tbody tr.ledger-row'));
  const fSearch = document.getElementById('f-search');
  const fRegion = document.getElementById('f-region');
  const fNonCo2 = document.getElementById('f-nonco2');
  const fRail = document.getElementById('f-rail');
  const toggleBtn = document.getElementById('toggle-all-btn');
  let expanded = false;

  function apply() {
    const q = (fSearch.value || '').trim().toLowerCase();
    const reg = fRegion.value || '';
    const nc = fNonCo2.value || '';
    const rl = fRail.value || '';
    const filtering = Boolean(q || reg || nc || rl);
    rows.forEach((tr, idx) => {
      const match = (!q || tr.dataset.search.includes(q)) &&
        (!reg || tr.dataset.region === reg) &&
        (!nc || tr.dataset.nonco2 === nc) &&
        (!rl || tr.dataset.rail === rl);
      const show = match && (filtering || expanded || idx < 25);
      tr.style.display = show ? 'table-row' : 'none';
    });
    if (toggleBtn) {
      toggleBtn.setAttribute('data-expanded', expanded ? '1' : '0');
      toggleBtn.style.display = filtering ? 'none' : 'inline-flex';
      const d = window.__vuelosLangDict;
      if (d) {
        toggleBtn.textContent = (expanded ? d.btn_show_top25 : d.btn_show_all).replace('{n}', String(rows.length));
      } else {
        toggleBtn.textContent = expanded ? 'Show top 25 corridors' : ('Show all ' + rows.length + ' corridors');
      }
    }
  }
  [fSearch, fRegion, fNonCo2, fRail].forEach((el) => el && el.addEventListener('input', apply));
  [fRegion, fNonCo2, fRail].forEach((el) => el && el.addEventListener('change', apply));
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => { expanded = !expanded; apply(); });
  }
  apply();

  if (track) {
    track.addEventListener('click', (e) => {
      const btn = e.target.closest('.ticker-item');
      if (!btn) return;
      const slug = btn.getAttribute('data-target');
      const tr = document.getElementById('row-' + slug);
      if (!tr) return;
      fSearch.value = ''; fRegion.value = ''; fNonCo2.value = ''; fRail.value = '';
      expanded = true;
      apply();
      tr.style.display = 'table-row';
      rows.forEach((r) => r.classList.remove('row-highlight'));
      void tr.offsetWidth;
      tr.classList.add('row-highlight');
      tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => tr.classList.remove('row-highlight'), 4000);
    });
  }
})();
${INQUIRY_JS}
${renderVuelosI18nJs(corridors.length)}
</script>
</body>
</html>`;
}

function renderDossierHtml(c) {
  const slug = slugify(c.corridor_id);
  const url = `${cfg.domain}/d/${slug}/`;
  const isV = SITE_MODE === "vuelos";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    license: "https://creativecommons.org/licenses/by/4.0/",
    name: `${c.corridor_id} — ${c.corridor_label} Scope 3 Cat 6 Reconciliation`,
    description: `ISO 14083 WTW (${c.co2_iso14083_kg} kg), UK DESNZ WTW/TTW (${c.co2_defra_kg}/${c.co2_defra_ttw_kg} kg), and ICAO ICEC (${c.co2_icao_kg} kg) reconciliation for ${c.corridor_id}.`,
    url,
    inLanguage: isV ? "es" : "en",
    dateModified: String(c.last_verified_utc || TODAY).slice(0, 10),
    creator: { "@type": "Organization", name: "Scope 3 Category 6 Observatory", email: "info@scope3cat6.org" },
  };
  return `<!doctype html>
<html lang="${isV ? "es" : "en"}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escHtml(c.corridor_id)} (${escHtml(c.corridor_label)}) | ${escHtml(cfg.brand)}</title>
<meta name="description" content="${escHtml(c.corridor_id)}: ISO 14083 ${escHtml(fmtNum(c.co2_iso14083_kg))} kg, DESNZ WTW/TTW ${escHtml(fmtNum(c.co2_defra_kg))}/${escHtml(fmtNum(c.co2_defra_ttw_kg))} kg, ICAO ${escHtml(fmtNum(c.co2_icao_kg))} kg, RFC 3161." />
<link rel="canonical" href="${escHtml(url)}" />
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<style>${SHARED_CSS}</style>
</head>
<body>
${renderHeader()}
<main>
  <section class="wrap hero">
    <div class="eyebrow"><a href="/">${isV ? "← Volver a" : "← Back to"} ${escHtml(cfg.brand)}</a> · ${escHtml(c.region_cluster)}</div>
    <h1>${escHtml(c.corridor_id)} — ${escHtml(c.corridor_label)}</h1>
    <p class="hero-sub">${isV ? "Distancia ortodrómica" : "Great-circle distance"} <strong>${escHtml(c.great_circle_km)} km</strong> (${escHtml(c.route_type.replaceAll("_", " "))}). ${isV ? "Marcos regulatorios" : "Regulatory triggers"}: ${escHtml(c.regulatory_trigger)}.</p>
    <div class="dossier-grid">
      <div class="dossier-box"><div class="label">ISO 14083:2023 (WTW)</div><div class="val">${escHtml(fmtNum(c.co2_iso14083_kg))} kg CO₂e</div></div>
      <div class="dossier-box"><div class="label">UK DESNZ / DEFRA (WTW / TTW)</div><div class="val">${escHtml(fmtNum(c.co2_defra_kg))} / ${escHtml(fmtNum(c.co2_defra_ttw_kg))} kg</div></div>
      <div class="dossier-box"><div class="label">ICAO ICEC v13</div><div class="val">${escHtml(fmtNum(c.co2_icao_kg))} kg CO₂e</div></div>
      <div class="dossier-box"><div class="label">${isV ? "Dispersión de Factores" : "Factor Variance Spread"}</div><div class="val">${escHtml(fmtNum(c.factor_variance_pct))}% (${escHtml(c.factor_variance_band)})</div></div>
      <div class="dossier-box"><div class="label">${isV ? "Multiplicador Business" : "Business Class Multiplier"}</div><div class="val">${escHtml(fmtNum(c.cabin_multiplier_biz, 2))}×</div></div>
      <div class="dossier-box"><div class="label">${isV ? "Sensibilidad No-CO₂ RF" : "Non-CO₂ RF Sensitivity"}</div><div class="val">${sensBadge(c.non_co2_sensitivity)} +${escHtml(fmtNum(c.rf_impact_delta_pct, 0))}%</div></div>
    </div>
  </section>

  <section class="wrap section-card">
    <h2>${isV ? "Contexto Regulatorio y Alternativa Ferroviaria" : "Compliance Context &amp; Rail-First Assessment"}</h2>
    <p class="section-lead">${escHtml(c.non_co2_notes || "")}</p>
    <p><strong>${isV ? "Estado del Mandato SAF" : "SAF Mandate Status"}:</strong> ${escHtml(c.saf_notes || "")} (${escHtml(fmtNum(c.saf_mandate_pct, 1))}%)</p>
    <p><strong>${isV ? "Alternativa Ferroviaria" : "Rail-First Alternative"}:</strong> ${escHtml(c.rail_time_comparison || c.modal_notes || "None viable")}</p>
    <p><strong>${isV ? "Prueba Criptográfica Vigente" : "Latest Cryptographic Proof"} (<code>latest_attestation_only</code>):</strong></p>
    <ul>
      <li><code>content_sha256</code>: <span class="mono">${escHtml(c.content_sha256)}</span></li>
      <li><code>prev_hash</code>: <span class="mono">${escHtml(c.prev_hash)}</span></li>
      <li><code>row_hash</code>: <span class="mono">${escHtml(c.row_hash)}</span></li>
      <li><code>RFC 3161 TSA</code>: ${c.tsa_verified ? "Verified" : "Pending"} · Provider: <code>${escHtml(c.tsa_provider || "—")}</code> · Serial: <span class="mono">${escHtml(c.tsa_serial_hex || "—")}</span></li>
      <li>TMC / ESG Lookup: <a href="/api/v1/corridor-lookup.json?pair=${escHtml(c.corridor_id)}"><code>/api/v1/corridor-lookup.json?pair=${escHtml(c.corridor_id)}</code></a></li>
      <li>Evidence Pack: <a href="/api/v1/evidence.json?corridor=${escHtml(c.corridor_id)}"><code>/api/v1/evidence.json?corridor=${escHtml(c.corridor_id)}</code></a></li>
    </ul>
  </section>

  ${renderInquiryAndLegal()}
</main>
<script>${INQUIRY_JS}</script>
</body>
</html>`;
}

function buildHeadersFile() {
  return `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: geolocation=(), microphone=(), camera=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data: https://server.arcgisonline.com https://tile.openstreetmap.org https://unpkg.com; connect-src 'self'; font-src 'self' data:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'
`;
}

function buildOpenApi() {
  return JSON.stringify({
    openapi: "3.1.0",
    info: {
      title: `${cfg.brand} Public Digest & TMC/ESG Lookup API`,
      version: "2.2.0",
      description: "Digest-only Scope 3 Category 6 public endpoints enforcing public_scope: latest_attestation_only. Supports SAP Concur, Navan, TravelPerk, Amex GBT, Workiva, and Watershed.",
      contact: { email: "info@scope3cat6.org" },
    },
    servers: [{ url: cfg.domain }],
    paths: {
      "/api/v1/health": { get: { summary: "Proxy health check", responses: { "200": { description: "OK" } } } },
      "/api/v1/corridor-lookup.json": {
        get: {
          summary: "TMC / Expense / ESG corridor lookup (full list or single IATA pair with cabin multipliers 1.0x/1.6x/2.9x/4.0x)",
          parameters: [
            { name: "pair", in: "query", schema: { type: "string", example: "MAD-GRU" } },
            { name: "origin", in: "query", schema: { type: "string", example: "AMS" } },
            { name: "dest", in: "query", schema: { type: "string", example: "JFK" } },
            { name: "region", in: "query", schema: { type: "string", example: "ES-LATAM" } },
            { name: "rail_first", in: "query", schema: { type: "string", enum: ["1", "true"] } },
          ],
          responses: { "200": { description: "Reconciled corridor emission factors, cabin multipliers, non-CO2 RF, SAF mandate, rail-first, and RFC 3161 proof." }, "404": { description: "Corridor not found" } },
        },
      },
      "/api/v1/corridors.json": {
        get: {
          summary: "List latest attested corridors for a site edition",
          parameters: [{ name: "site", in: "query", schema: { type: "string", enum: ["scope3cat6_org", "sustainable_flights", "vuelos_flights"] } }],
          responses: { "200": { description: "Corridor array with ISO 14083, DESNZ WTW/TTW, ICAO ICEC, non-CO2 RF, SAF, rail-first, and RFC 3161 status." } },
        },
      },
      "/api/v1/evidence.json": {
        get: {
          summary: "Single corridor JSON Evidence Pack (latest_attestation_only)",
          parameters: [{ name: "corridor", in: "query", required: true, schema: { type: "string", example: "AMS-JFK" } }],
          responses: { "200": { description: "Digest-only evidence pack" }, "404": { description: "Not found" } },
        },
      },
      "/api/v1/feedback": {
        post: { summary: "Submit inquiry, NDA dataroom request, or source suggestion to info@scope3cat6.org", responses: { "200": { description: "Delivered" }, "202": { description: "Queued asynchronously" } } },
      },
    },
  }, null, 2);
}

function buildLlmsTxt(corridors) {
  return [
    `# ${cfg.brand}`,
    "",
    `> ${cfg.tagline}`,
    "",
    `- Domain: ${cfg.domain}`,
    `- Contact: info@scope3cat6.org`,
    `- Languages: ${SITE_MODE === "vuelos" ? "es (default), en, pt (?lang=es|en|pt, zero-cookie)" : "en"}`,
    `- Public Scope: latest_attestation_only (multi-year historical chains & s3c6-vault are NDA-only)`,
    `- Active Corridors: ${corridors.length}`,
    `- Cabin Multipliers: Economy 1.0x, Premium Economy 1.6x, Business 2.9x, First 4.0x`,
    `- Methodologies: ISO 14083:2023 (WTW), UK DESNZ/DEFRA (WTW & TTW), ICAO ICEC v13`,
    `- TMC/ESG Compatibility: SAP Concur, Navan, TravelPerk, Amex GBT, Workiva, Watershed`,
    "",
    "## Verified Endpoints",
    `- ${cfg.domain}/api/v1/corridor-lookup.json`,
    `- ${cfg.domain}/api/v1/corridor-lookup.json?pair=MAD-GRU`,
    `- ${cfg.domain}/api/v1/corridor-lookup.json?origin=AMS&dest=JFK`,
    `- ${cfg.domain}/api/v1/corridors.json?site=${cfg.siteCode}`,
    `- ${cfg.domain}/api/v1/evidence.json?corridor=AMS-JFK`,
    `- ${cfg.domain}/openapi.json`,
    `- ${cfg.domain}/feed.xml`,
    `- ${cfg.domain}/sitemap.xml`,
  ].join("\n") + "\n";
}

function buildLlmsFullTxt(corridors) {
  const head = buildLlmsTxt(corridors) + "\n## Corridor Registry\n\n";
  const body = corridors
    .map((c) => `- **${c.corridor_id}** (${c.corridor_label}, ${c.great_circle_km} km, ${c.region_cluster}): ISO ${fmtNum(c.co2_iso14083_kg)} kg | DESNZ WTW/TTW ${fmtNum(c.co2_defra_kg)}/${fmtNum(c.co2_defra_ttw_kg)} kg | ICAO ${fmtNum(c.co2_icao_kg)} kg | Spread ${fmtNum(c.factor_variance_pct)}% | Non-CO2 ${c.non_co2_sensitivity} (+${fmtNum(c.rf_impact_delta_pct, 0)}%) | SAF ${fmtNum(c.saf_mandate_pct, 1)}% | Rail: ${c.rail_alternative_flag ? c.rail_time_comparison : "none"} | row_hash ${String(c.row_hash_short || "").slice(0, 12)}`)
    .join("\n");
  return head + body + "\n";
}

function buildFeedXml(corridors) {
  const items = corridors.slice(0, 40).map((c) => {
    const slug = slugify(c.corridor_id);
    const link = SITE_MODE === "hub" ? `https://sustainable.flights/d/${slug}/` : `${cfg.domain}/d/${slug}/`;
    const pub = new Date(c.last_verified_utc || Date.now()).toUTCString();
    return `  <item>
    <title>${escXml(`${c.corridor_id} — ${c.corridor_label} (${fmtNum(c.co2_iso14083_kg)} kg ISO 14083)`)}</title>
    <link>${escXml(link)}</link>
    <guid isPermaLink="false">${escXml(`s3c6:${c.corridor_id}:${c.row_hash_short}`)}</guid>
    <pubDate>${escXml(pub)}</pubDate>
    <description>${escXml(`DESNZ WTW/TTW ${fmtNum(c.co2_defra_kg)}/${fmtNum(c.co2_defra_ttw_kg)} kg, ICAO ${fmtNum(c.co2_icao_kg)} kg, spread ${fmtNum(c.factor_variance_pct)}%, non-CO2 ${c.non_co2_sensitivity}, RFC 3161 ${c.tsa_verified ? "verified" : "pending"}.`)}</description>
  </item>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${escXml(cfg.brand)} — Attested Corridors</title>
  <link>${escXml(cfg.domain)}/</link>
  <description>${escXml(cfg.desc)}</description>
  <lastBuildDate>${escXml(new Date().toUTCString())}</lastBuildDate>
${items}
</channel></rss>
`;
}

function buildSitemapXml(urls) {
  const entries = urls.map((u) => `  <url><loc>${escXml(u)}</loc><lastmod>${TODAY}</lastmod></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

async function main() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  console.log(`Building S3C6 mode=${SITE_MODE} from ${BUILD_ORIGIN}...`);
  const allFeed = await fetchJson(`${BUILD_ORIGIN}/api/v1/corridors.json?site=scope3cat6_org`);
  const sustFeed = await fetchJson(`${BUILD_ORIGIN}/api/v1/corridors.json?site=sustainable_flights`);
  const vuelosFeed = await fetchJson(`${BUILD_ORIGIN}/api/v1/corridors.json?site=vuelos_flights`);

  let activeFeed = allFeed;
  let sitemapUrls = [`${cfg.domain}/`];

  if (SITE_MODE === "hub") {
    writeFile("index.html", renderHubHtml(allFeed, sustFeed, vuelosFeed));
  } else {
    activeFeed = SITE_MODE === "vuelos" ? vuelosFeed : sustFeed;
    writeFile("index.html", renderOutletHtml(activeFeed));
    for (const c of activeFeed.corridors || []) {
      const slug = slugify(c.corridor_id);
      writeFile(`d/${slug}/index.html`, renderDossierHtml(c));
      sitemapUrls.push(`${cfg.domain}/d/${slug}/`);
    }
  }

  const corridors = activeFeed.corridors || [];
  writeFile("_headers", buildHeadersFile());
  writeFile("openapi.json", buildOpenApi());
  writeFile("llms.txt", buildLlmsTxt(corridors));
  writeFile("llms-full.txt", buildLlmsFullTxt(corridors));
  writeFile("feed.xml", buildFeedXml(corridors));
  writeFile("sitemap.xml", buildSitemapXml(sitemapUrls));
  writeFile("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${cfg.domain}/sitemap.xml\n`);

  const digest = crypto.createHash("sha256").update(JSON.stringify(corridors.map((c) => c.row_hash))).digest("hex");
  console.log(`Built dist/ for ${SITE_MODE}: ${corridors.length} corridors, ${sitemapUrls.length} URLs, merkle_digest=${digest.slice(0, 16)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
