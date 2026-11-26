import { AxiosError } from "axios";
import { before, after, afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { createServer } from "vite";

let server,
  ui,
  userEvent,
  React,
  MemoryRouter,
  App,
  AuthProvider,
  sessionStore,
  client,
  SelectInput;
let projects,
  profiles,
  applications,
  collaborations,
  calls,
  skillCatalog,
  messages,
  notices;
const runtimeErrors = [];
const skill = {
  _id: "s1",
  codigo: "React",
  titulo: "React",
  descripcion: "Interfaces",
};
const initialProfile = {
  _id: "f1",
  descripcion: "Frontend",
  habilidadesRequeridas: ["s1"],
  habilidadesOpcionales: [],
  estadoPostulaciones: "abiertas",
  busquedaAbierta: true,
  tipoCompromiso: { tipo: "horas_semanales", horas: 4 },
  modalidadColaboracion: "gratuita",
};
const simulatedOrganizations = [{ _id: "o1", nombre: "Organización comunidad" }];
const simulatedCollaborators = [
  {
    _id: "c1",
    nombreFantasia: "Colaboradora",
    cuentaGit: "prueba",
    habilidades: ["s1"],
    aceptaNotificaciones: true,
  },
];
const session = (rol) => ({
  token: `header.${Buffer.from(JSON.stringify({ sub: rol === "colectivo" ? "o1" : "c1", usuario: "cuenta-prueba", rol, exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.signature`,
  rol,
  _id: rol === "colectivo" ? "o1" : "c1",
});

before(async () => {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", {
    url: "http://localhost/",
    pretendToBeVisual: true,
  });
  globalThis.window = dom.window;
  dom.window.scrollTo = () => {};
  dom.window.addEventListener("error", (event) =>
    runtimeErrors.push(event.error?.message || event.message),
  );
  globalThis.document = dom.window.document;
  Object.defineProperty(globalThis, "navigator", {
    value: dom.window.navigator,
    configurable: true,
  });
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.HTMLFormElement = dom.window.HTMLFormElement;
  globalThis.Element = dom.window.Element;
  globalThis.Node = dom.window.Node;
  globalThis.ShadowRoot = dom.window.ShadowRoot;
  globalThis.HTMLInputElement = dom.window.HTMLInputElement;
  globalThis.HTMLSelectElement = dom.window.HTMLSelectElement;
  globalThis.DocumentFragment = dom.window.DocumentFragment;
  globalThis.Event = dom.window.Event;
  globalThis.CustomEvent = dom.window.CustomEvent;
  globalThis.MutationObserver = dom.window.MutationObserver;
  globalThis.getComputedStyle = dom.window.getComputedStyle;
  globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(
    dom.window,
  );
  globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(
    dom.window,
  );
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  dom.window.HTMLElement.prototype.hasPointerCapture = () => false;
  dom.window.HTMLElement.prototype.setPointerCapture = () => {};
  dom.window.HTMLElement.prototype.releasePointerCapture = () => {};
  dom.window.HTMLElement.prototype.scrollIntoView = () => {};
  globalThis.HTMLDialogElement = dom.window.HTMLDialogElement;
  globalThis.FormData = dom.window.FormData;
  Object.defineProperty(globalThis, "localStorage", {
    value: dom.window.localStorage,
    configurable: true,
  });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  dom.window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  React = await import("react");
  ui = await import("@testing-library/react");
  userEvent = (await import("@testing-library/user-event")).default;
  MemoryRouter = (await import("react-router-dom")).MemoryRouter;
  server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    logLevel: "error",
  });
  App = (await server.ssrLoadModule("/src/app/App.jsx")).App;
  AuthProvider = (
    await server.ssrLoadModule("/src/features/auth/context/AuthProvider.jsx")
  ).AuthProvider;
  sessionStore = await server.ssrLoadModule(
    "/src/shared/session/sessionStore.js",
  );
  client = (await server.ssrLoadModule("/src/shared/api/httpClient.js"))
    .httpClient;
  SelectInput = (
    await server.ssrLoadModule("/src/shared/components/SelectInput.jsx")
  ).SelectInput;
});
after(async () => {
  await server?.close();
  window?.close();
});

test("menú lateral permite navegar por rol y cerrar sesión", async () => {
  for (const role of ["colaboradora", "colectivo"]) {
    setup(role, "/mi-espacio");
    const user = userEvent.setup({ document });
    const trigger = ui.screen.getByRole("button", {
      name: "Abrir menú de mi cuenta",
    });
    await user.click(trigger);
    const drawer = ui.screen.getByRole("dialog", { name: "Mi cuenta" });
    assert.equal(trigger.getAttribute("aria-expanded"), "true");
    assert.equal(
      Boolean(
        ui
          .within(drawer)
          .queryByRole("link", { name: "Crear proyecto", exact: true }),
      ),
      role === "colectivo",
    );
    await user.click(
      ui.within(drawer).getByRole("link", {
        name: role === "colectivo" ? "Mensajes" : "Avisos",
        exact: true,
      }),
    );
    await ui.screen.findByRole("heading", {
      name: role === "colectivo" ? "Mensajes" : "Avisos",
      level: 1,
    });
    assert.equal(ui.screen.queryByRole("dialog", { name: "Mi cuenta" }), null);
    await user.click(trigger);
    await user.click(
      ui
        .within(ui.screen.getByRole("dialog", { name: "Mi cuenta" }))
        .getByRole("button", { name: "Cerrar sesión", exact: true }),
    );
    await ui.screen.findByRole("heading", {
      name: "Qué bueno verte por acá.",
      level: 1,
    });
    assert.equal(sessionStore.getSession(), null);
    ui.cleanup();
  }
});
afterEach(() => {
  ui.cleanup();
  sessionStore.clearSession();
  assert.deepEqual(
    runtimeErrors.splice(0),
    [],
    "La interfaz no debe arrojar errores de ejecución",
  );
});

const normalizeText = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Como el backend: las colaboraciones traen proyecto, perfil y colaboradora con sus nombres.
function withNames(item) {
  const project = projects.find((p) => p._id === item.id_proyecto);
  const profile = profiles.find((p) => p._id === item.id_perfil);
  const person = simulatedCollaborators.find(
    (p) => p._id === item.id_colaboradora,
  );
  return {
    ...item,
    ...(project && {
      proyecto: {
        _id: project._id,
        titulo: project.titulo,
        finalizado: project.finalizado,
      },
    }),
    ...(profile && {
      perfil: { _id: profile._id, descripcion: profile.descripcion },
    }),
    ...(person && {
      colaboradora: { _id: person._id, nombreFantasia: person.nombreFantasia },
    }),
  };
}

function setup(rol, path, beforeResponse) {
  calls = [];
  messages = [];
  notices = [];
  skillCatalog = [skill];
  applications = [];
  collaborations = [];
  profiles = [{ ...initialProfile }];
  projects = [
    {
      _id: "p1",
      titulo: "Proyecto comunidad",
      descripcion: "Una causa para colaborar",
      id_colectivo: "o1",
      finalizado: false,
      perfilesRequeridos: ["f1"],
    },
  ];
  client.defaults.adapter = async (config) => {
    if (beforeResponse) await beforeResponse(config);
    const body = config.data ? JSON.parse(config.data) : undefined;
    calls.push({
      method: config.method,
      url: config.url,
      body,
      params: config.params,
    });
    let data;
    // Los listados que el backend pagina: se cortan con page/limit al final.
    let paginated = false;
    let extra = {};
    if (config.method === "post" && config.url === "/perfiles") {
      const profile = {
        ...body,
        _id: "f2",
        // Como el backend: el DTO dice si la búsqueda está abierta.
        busquedaAbierta: body.estadoPostulaciones !== "cerradas",
        habilidadesRequeridas: body.habilidadesRequeridas.map(
          (code) => skillCatalog.find((item) => item.codigo === code)._id,
        ),
      };
      profiles.push(profile);
      data = profile;
    } else if (config.method === "post" && config.url === "/proyectos") {
      const project = {
        ...body,
        _id: "p2",
        id_colectivo: "o1",
        finalizado: false,
      };
      projects.push(project);
      data = project;
    } else if (
      config.method === "post" &&
      config.url.endsWith("/postulaciones")
    ) {
      const application = { ...body, _id: "a1", estado: "pendiente" };
      applications.push(application);
      data = application;
    } else if (
      config.method === "patch" &&
      config.url.includes("/postulaciones/")
    ) {
      const item = applications.find(
        (item) => item._id === config.url.split("/").at(-1),
      );
      item.estado = body.estado;
      if (body.estado === "aceptada") {
        const collaboration = {
          _id: "co1",
          id_proyecto: "p1",
          id_perfil: "f1",
          id_colaboradora: "c1",
          anonima: item.anonima,
        };
        collaborations.push(collaboration);
        data = collaboration;
      } else data = item;
    } else if (
      config.method === "delete" &&
      config.url.startsWith("/colaboraciones/")
    ) {
      data = collaborations.find(
        (item) => item._id === config.url.split("/").at(-1),
      );
      collaborations = collaborations.filter((item) => item._id !== data._id);
    } else if (
      config.method === "get" &&
      /^\/colectivos\/[^/]+\/proyectos$/.test(config.url)
    ) {
      // Proyectos de una organización, con sus perfiles completos como los devuelve el backend.
      const organizationId = config.url.split("/")[2];
      data = projects
        .filter((project) => project.id_colectivo === organizationId)
        .map((project) => ({
          ...project,
          perfilesRequeridos: (project.perfilesRequeridos || [])
            .map((id) => profiles.find((profile) => profile._id === id))
            .filter(Boolean),
        }));
    } else if (
      config.method === "get" &&
      /^\/(proyectos|colectivos|colaboradoras)\/[^/]+$/.test(config.url)
    ) {
      // Detalle por id: mismos datos que los listados simulados, o 404.
      const [, resource, id] = config.url.split("/");
      const catalog = {
        proyectos: projects,
        colectivos: simulatedOrganizations,
        colaboradoras: simulatedCollaborators,
      }[resource];
      data = catalog.find((item) => item._id === id);
      if (!data)
        throw Object.assign(new Error("Not found"), {
          response: { status: 404, data: { message: "No existe" } },
        });
    } else if (config.url === "/colaboraciones")
      data = collaborations.map(withNames);
    else if (config.url.endsWith("/colaboraciones"))
      // Vista pública: una anónima llega sin id ni nombre de la colaboradora.
      data = collaborations.map(withNames).map((item) =>
        item.anonima
          ? { ...item, id_colaboradora: null, colaboradora: null }
          : item,
      );
    else if (config.url === "/proyectos") {
      // Como el backend: filtra (abiertos/compatibles, q) y trae perfiles y organización.
      const text = normalizeText(config.params?.q || "");
      data = projects
        .filter(
          (project) =>
            !(config.params?.abiertos || config.params?.compatibles) ||
            (!project.finalizado &&
              project.perfilesRequeridos.some(
                (id) =>
                  profiles.find((profile) => profile._id === id)
                    ?.estadoPostulaciones !== "cerradas",
              )),
        )
        .filter(
          (project) =>
            !text ||
            normalizeText(`${project.titulo} ${project.descripcion}`).includes(
              text,
            ),
        )
        .map((project) => {
          const organization = simulatedOrganizations.find(
            (item) => item._id === project.id_colectivo,
          );
          return {
            ...project,
            perfilesRequeridos: project.perfilesRequeridos
              .map((id) => profiles.find((profile) => profile._id === id))
              .filter(Boolean),
            ...(organization && {
              colectivo: { _id: organization._id, nombre: organization.nombre },
            }),
          };
        });
      paginated = true;
    }
    else if (config.url === "/perfiles") data = profiles;
    else if (config.url === "/habilidades") data = skillCatalog;
    else if (config.url === "/colectivos") data = simulatedOrganizations;
    else if (config.url === "/colaboradoras") {
      // ?compatibles=true: como el backend, paginadas y cada una con su búsqueda compatible.
      paginated = Boolean(config.params?.compatibles);
      data = config.params?.compatibles
        ? simulatedCollaborators.map((person) => ({
            ...person,
            perfilesCompatibles: [
              {
                proyecto: { _id: projects[0]._id, titulo: projects[0].titulo },
                perfil: { _id: "f1", descripcion: initialProfile.descripcion },
              },
            ],
          }))
        : simulatedCollaborators;
    }
    else if (/^\/colectivos\/[^/]+\/postulaciones$/.test(config.url)) {
      // Como el backend: las postulaciones de los proyectos propios, con proyecto y perfil.
      const own = projects.filter((project) => project.id_colectivo === "o1");
      data = applications
        .filter(
          (item) =>
            own.some((project) => project._id === item.id_proyecto) &&
            (!config.params?.estado || item.estado === config.params.estado),
        )
        .map((item) => {
          const project = own.find((p) => p._id === item.id_proyecto);
          const profile = profiles.find((p) => p._id === item.id_perfil);
          return {
            ...item,
            proyecto: { _id: project._id, titulo: project.titulo },
            perfil: profile ? { _id: profile._id, descripcion: profile.descripcion } : null,
          };
        });
      paginated = true;
    }
    else if (config.url.endsWith("/perfiles"))
      data = profiles.filter((profile) =>
        projects
          .find((project) => project._id === config.url.split("/")[2])
          ?.perfilesRequeridos.includes(profile._id),
      );
    else if (config.url.endsWith("/postulaciones")) {
      const [, , projectId, , profileId] = config.url.split("/");
      data = applications.filter(
        (item) => item.id_proyecto === projectId && item.id_perfil === profileId,
      );
      // Como el backend: el cupo del perfil, contado con las aceptadas.
      extra = {
        cupo: {
          limite:
            profiles.find((profile) => profile._id === profileId)
              ?.cantidadColaboradoras ?? null,
          ocupados: data.filter((item) => item.estado === "aceptada").length,
        },
      };
    }
    else if (config.url === "/mensajes") {
      // Como el backend: cada mensaje con los nombres, y q busca en contenido y nombres.
      const text = normalizeText(config.params?.q || "");
      data = messages
        .map((item) => {
          const organization = simulatedOrganizations.find(
            (org) => org._id === (item.id_colectivo?._id || item.id_colectivo),
          );
          const person = simulatedCollaborators.find(
            (p) => p._id === item.id_colaboradora,
          );
          return {
            ...item,
            ...(organization && {
              colectivo: { _id: organization._id, nombre: organization.nombre },
            }),
            ...(person && {
              colaboradora: { _id: person._id, nombreFantasia: person.nombreFantasia },
            }),
          };
        })
        .filter(
          (item) =>
            !text ||
            normalizeText(
              `${item.contenido} ${item.colectivo?.nombre || ""} ${item.colaboradora?.nombreFantasia || ""}`,
            ).includes(text),
        );
    }
    else if (config.url === "/notificaciones") data = notices;
    else if (
      config.url.endsWith("/colaboraciones") ||
      config.url.endsWith("/logros") ||
      config.url === "/notificaciones" ||
      config.url === "/mensajes"
    )
      data = [];
    else if (data === undefined)
      throw new Error(`Request inesperado: ${config.method} ${config.url}`);
    let meta = {
      page: 1,
      totalPages: 1,
      total: Array.isArray(data) ? data.length : 1,
    };
    if (paginated && config.params?.page) {
      const page = Number(config.params.page);
      const limit = Number(config.params.limit) || 5;
      meta = {
        page,
        limit,
        total: data.length,
        totalPages: Math.ceil(data.length / limit),
      };
      data = data.slice((page - 1) * limit, page * limit);
    }
    return {
      status: 200,
      headers: {},
      config,
      data: { status: "success", data, ...meta, ...extra },
    };
  };
  if (rol) sessionStore.setSession(session(rol));
  else sessionStore.clearSession();
  ui.render(
    React.createElement(
      MemoryRouter,
      { initialEntries: [path] },
      React.createElement(AuthProvider, null, React.createElement(App)),
    ),
  );
  return userEvent.setup({ document });
}

test(
  "colaboradora se postula anónimamente con sus habilidades reales",
  { timeout: 30000 },
  async () => {
    const user = setup("colaboradora", "/proyectos/p1");
    await ui.screen.findByRole("button", { name: /^Postularme como / });
    await user.click(
      ui.screen.getByRole("checkbox", { name: /participación sea anónima/ }),
    );
    await user.click(
      ui.screen.getByRole("button", { name: /^Postularme como / }),
    );
    await ui.screen.findByText(/Tu postulación quedó pendiente de revisión/);
    const posted = calls.find(
      (call) => call.method === "post" && call.url.endsWith("/postulaciones"),
    );
    assert.deepEqual(posted.body, { habilidades: ["React"], anonima: true });
    assert.equal(
      ui.screen.queryByRole("button", { name: "Crear un proyecto" }),
      null,
    );
  },
);

test(
  "colectivo crea perfil y proyecto y abre su administración",
  { timeout: 30000 },
  async () => {
    const user = setup("colectivo", "/proyectos/nuevo");
    await ui.screen.findByLabelText("Nombre del perfil");
    await user.type(
      ui.screen.getByLabelText("Título del proyecto"),
      "Proyecto de prueba funcional",
    );
    await user.type(
      ui.screen.getByLabelText("Descripción", { exact: true }),
      "Descripción de la causa",
    );
    await user.type(
      ui.screen.getByLabelText("Nombre del perfil"),
      "Frontend para la causa",
    );
    await user.type(ui.screen.getByLabelText("Cantidad de horas"), "5");
    const required = ui.screen.getByRole("group", {
      name: "Habilidades requeridas",
    });
    await user.click(
      ui.within(required).getByRole("checkbox", { name: "React" }),
    );
    await user.click(
      ui.screen.getByRole("button", { name: "Guardar y agregar este perfil" }),
    );
    await ui.screen.findByText("1 perfil listo para asociar");
    await user.click(
      ui.screen.getByRole("button", { name: "Publicar proyecto" }),
    );
    await ui.screen.findByRole("heading", {
      name: "Proyecto de prueba funcional",
      level: 1,
    });
    const posted = calls.find(
      (call) => call.method === "post" && call.url === "/proyectos",
    );
    assert.deepEqual(posted.body, {
      titulo: "Proyecto de prueba funcional",
      descripcion: "Descripción de la causa",
      perfilesRequeridos: ["f2"],
    });
    assert.ok(ui.screen.getByRole("button", { name: "Finalizar proyecto" }));
  },
);

test(
  "colectivo acepta postulación pendiente y conserva anonimato público",
  { timeout: 30000 },
  async () => {
    const user = setup("colectivo", "/proyectos/p1");
    applications.push({
      _id: "a1",
      id_proyecto: "p1",
      id_perfil: "f1",
      habilidades: ["s1"],
      anonima: true,
      estado: "pendiente",
    });
    await ui.screen.findByRole("button", { name: /^Aceptar postulación / });
    await user.click(
      ui.screen.getByRole("button", { name: /^Aceptar postulación / }),
    );
    await user.click(
      ui.screen.getByRole("button", {
        name: "Confirmar decisión",
        exact: true,
      }),
    );
    await ui.screen.findByText("Aceptada");
    assert.equal(collaborations.length, 1);
    assert.equal(collaborations[0].anonima, true);
    assert.deepEqual(
      calls.find(
        (call) =>
          call.method === "patch" && call.url.includes("/postulaciones/"),
      ).body,
      { estado: "aceptada" },
    );
    await ui.screen.findByText(
      "Postulación aceptada. La colaboración ya está creada.",
    );
    const team = ui.screen.getByRole("region", { name: "Equipo del proyecto" });
    await ui.within(team).findByText("Participación pública anónima");
    assert.ok(ui.within(team).getByRole("button", { name: /Desvincular/ }));
  },
);

test("con el cupo completo, Aceptar queda deshabilitado y se avisa", async () => {
  setup("colectivo", "/proyectos/p1");
  profiles[0].cantidadColaboradoras = 1;
  applications.push(
    { _id: "a0", id_proyecto: "p1", id_perfil: "f1", habilidades: ["s1"], estado: "aceptada" },
    { _id: "a1", id_proyecto: "p1", id_perfil: "f1", habilidades: ["s1"], estado: "pendiente" },
  );
  const accept = await ui.screen.findByRole("button", {
    name: /^Aceptar postulación /,
  });
  await ui.screen.findByText(/Cupo completo \(1\/1\)/);
  assert.equal(accept.disabled, true);
  // Rechazar sigue disponible.
  assert.equal(
    ui.screen.getByRole("button", { name: /^Rechazar postulación / }).disabled,
    false,
  );
});

test(
  "baja de colaboración exige confirmación de permanencia y actualiza la lista",
  { timeout: 30000 },
  async () => {
    const user = setup("colaboradora", "/colaboraciones");
    collaborations.push({
      _id: "co1",
      id_proyecto: "p1",
      id_perfil: "f1",
      id_colaboradora: "c1",
      anonima: true,
    });
    await ui.screen.findByRole("button", { name: "Darme de baja" });
    await user.click(ui.screen.getByRole("button", { name: "Darme de baja" }));
    await ui.screen.findByText(/Esta baja es permanente/);
    assert.equal(
      calls.some((call) => call.method === "delete"),
      false,
    );
    await user.click(
      ui.screen.getByRole("button", { name: "Confirmar baja permanente" }),
    );
    await ui.screen.findByText("Te diste de baja del proyecto.");
    assert.equal(collaborations.length, 0);
    assert.equal(
      calls.find((call) => call.method === "delete").url,
      "/colaboraciones/co1",
    );
  },
);

test("editar con habilidades no resolubles bloquea el guardado sin enviar PATCH", async () => {
  const user = setup("colectivo", "/proyectos/p1");
  profiles[0].habilidadesOpcionales = ["habilidad-ausente"];
  await ui.screen.findByRole("button", { name: "Editar búsqueda de Frontend" });
  await user.click(
    ui.screen.getByRole("button", { name: "Editar búsqueda de Frontend" }),
  );
  await ui.screen.findByText(
    /No pudimos resolver todas las habilidades de este perfil/,
  );
  assert.equal(
    ui.screen.queryByRole("button", { name: "Guardar perfil" }),
    null,
  );
  assert.equal(
    calls.some((call) => call.method === "patch"),
    false,
  );
  await user.click(ui.screen.getByRole("button", { name: "Cancelar edición" }));
  assert.ok(
    ui.screen.getByRole("button", { name: "Editar búsqueda de Frontend" }),
  );
});

test("varios perfiles comparten una sola carga de la colaboradora", async () => {
  setup("colaboradora", "/proyectos/p1");
  profiles.push(
    { ...initialProfile, _id: "f2" },
    { ...initialProfile, _id: "f3" },
  );
  projects[0].perfilesRequeridos.push("f2", "f3");
  await ui.waitFor(() =>
    assert.equal(
      ui.screen.getAllByRole("button", { name: /^Postularme como / }).length,
      3,
    ),
  );
  // La cuenta se carga una sola vez y por id; el listado de colaboradoras ya no se pide.
  assert.equal(
    calls.filter((call) => call.url === "/colaboradoras/c1").length,
    1,
  );
  assert.equal(calls.filter((call) => call.url === "/colaboradoras").length, 0);
  // Una lectura para el detalle público y una para resolver las habilidades de la cuenta.
  assert.equal(calls.filter((call) => call.url === "/habilidades").length, 2);
});

test("enlace de tarjeta tiene nombre propio y permite abrir el detalle con teclado", async () => {
  const user = setup("colaboradora", "/proyectos");
  const link = await ui.screen.findByRole("link", {
    name: "Conocer el proyecto: Proyecto comunidad",
  });
  link.focus();
  await user.keyboard("{Enter}");
  await ui.screen.findByRole("heading", {
    level: 1,
    name: "Proyecto comunidad",
  });
  assert.equal(document.activeElement.id, "contenido");
});

test("navegación de organización permite recorrer todas sus pantallas", async () => {
  const user = setup("colectivo", "/mi-espacio");
  projects.push({
    ...projects[0],
    _id: "p-final",
    titulo: "Proyecto finalizado propio",
    finalizado: true,
  });
  projects.push({
    ...projects[0],
    _id: "p-ajeno",
    titulo: "Proyecto de otra organización",
    id_colectivo: "otra",
  });
  const routes = [
    ["Nuestra organización", "Nuestra organización"],
    ["Crear proyecto", "Una idea que necesita equipo."],
    ["Buscar colaboradoras", "Talento para hacer equipo."],
    ["Mensajes", "Mensajes"],
    ["Avisos", "Avisos"],
    ["Mi espacio", "Hola, cuenta-prueba."],
  ];
  for (const [label, title] of routes) {
    await user.click(
      ui
        .within(ui.screen.getByRole("navigation", { name: "Mi cuenta" }))
        .getByRole("link", { name: label, exact: true }),
    );
    await ui.screen.findByRole("heading", { name: title, level: 1 });
    assert.equal(document.activeElement.id, "contenido");
    if (label === "Nuestra organización") {
      const projectLink = await ui.screen.findByRole("link", {
        name: "Ver proyectos ↗",
      });
      assert.equal(projectLink.getAttribute("href"), "/proyectos?propios=true");
      await user.click(projectLink);
      await ui.screen.findByRole("link", {
        name: "Conocer el proyecto: Proyecto finalizado propio",
      });
      assert.equal(
        ui.screen.queryByRole("link", {
          name: "Conocer el proyecto: Proyecto de otra organización",
        }),
        null,
      );
    }
  }
  assert.equal(
    calls.some((call) =>
      ["post", "patch", "delete", "put"].includes(call.method),
    ),
    false,
  );
});

test("el directorio muestra las compatibles con las búsquedas propias y con qué encajan", async () => {
  const user = setup("colectivo", "/colaboradoras");
  await ui.screen.findByRole("heading", { name: "Colaboradora", level: 2 });
  ui.screen.getByText(`Encaja con: ${projects[0].titulo} · Frontend`, {
    exact: false,
  });
  const listCall = calls.find((call) => call.url === "/colaboradoras");
  assert.equal(listCall.params.compatibles, true);
  // Ya no baja todos los perfiles del sistema para armar el filtro.
  assert.equal(
    calls.some((call) => call.method === "get" && call.url === "/perfiles"),
    false,
  );
  // El filtro ofrece solo las búsquedas abiertas propias.
  await user.click(ui.screen.getByRole("combobox"));
  await ui.screen.findByRole("option", {
    name: `${projects[0].titulo} · Frontend`,
  });
});

test("el directorio de colaboradoras es solo para organizaciones, aunque se escriba la URL", async () => {
  setup("colaboradora", "/colaboradoras");
  await ui.screen.findByRole("heading", {
    name: "Esta sección es para otro tipo de cuenta.",
    level: 1,
  });
  assert.equal(
    ui.screen.queryByRole("heading", { name: "Talento para hacer equipo." }),
    null,
  );
  assert.equal(
    calls.some((call) => call.url === "/colaboradoras"),
    false,
  );
});

test("colaboradora puede abrir el perfil público de otra persona sin volver al directorio", async () => {
  setup("colaboradora", "/colaboradoras/c1");
  await ui.screen.findByRole("heading", { name: "Colaboradora", level: 1 });
  assert.equal(
    ui.screen.queryByRole("link", { name: "← Volver a las colaboradoras" }),
    null,
  );
  assert.ok(calls.some((call) => call.url === "/colaboradoras/c1"));
});

test("colaboradora recorre sus pantallas sin el directorio ni controles exclusivos de organización", async () => {
  const user = setup("colaboradora", "/mi-espacio");
  for (const [label, title] of [
    ["Mi perfil", "Mi perfil"],
    ["Mis colaboraciones", "Tus colaboraciones"],
    ["Avisos", "Avisos"],
  ]) {
    await user.click(
      ui
        .within(ui.screen.getByRole("navigation", { name: "Mi cuenta" }))
        .getByRole("link", { name: label, exact: true }),
    );
    await ui.screen.findByRole("heading", { name: title, level: 1 });
    assert.equal(
      ui
        .within(ui.screen.getByRole("navigation", { name: "Mi cuenta" }))
        .queryByRole("link", { name: "Buscar colaboradoras", exact: true }),
      null,
    );
    assert.equal(
      ui.screen.queryByRole("link", { name: "Crear proyecto", exact: true }),
      null,
    );
    assert.equal(
      ui.screen.queryByRole("button", { name: "Enviar mensaje", exact: true }),
      null,
    );
  }
});

test("visitante que abre una pantalla privada recibe acceso a login", async () => {
  setup(null, "/colaboraciones");
  await ui.screen.findByRole("heading", {
    name: "Qué bueno verte por acá.",
    level: 1,
  });
  assert.ok(ui.screen.getByLabelText("Usuario"));
  assert.equal(
    ui.screen.queryByRole("button", { name: "Darme de baja" }),
    null,
  );
});

test("cancelar una baja devuelve al listado sin modificar la colaboración", async () => {
  const user = setup("colaboradora", "/colaboraciones");
  collaborations.push({
    _id: "co1",
    id_proyecto: "p1",
    id_perfil: "f1",
    id_colaboradora: "c1",
    anonima: false,
  });
  await user.click(
    await ui.screen.findByRole("button", { name: "Darme de baja" }),
  );
  const dialog = await ui.screen.findByRole("dialog", {
    name: "¿Dejar de colaborar en este proyecto?",
  });
  assert.ok(ui.within(dialog).getByText("Proyecto: Proyecto comunidad."));
  await user.click(ui.within(dialog).getByRole("button", { name: "Cancelar" }));
  assert.equal(ui.screen.queryByRole("dialog"), null);
  assert.equal(collaborations.length, 1);
  assert.equal(
    calls.some((call) => call.method === "delete"),
    false,
  );
});

test("una colaboradora que ya participa recibe acceso a su colaboración sin nueva postulación", async () => {
  setup("colaboradora", "/proyectos/p1");
  collaborations.push({
    _id: "co1",
    id_proyecto: "p1",
    id_colaboradora: "c1",
    anonima: true,
  });
  await ui.screen.findByText("Ya formás parte del equipo de este proyecto.");
  assert.equal(
    ui.screen.queryByRole("button", { name: /^Postularme como / }),
    null,
  );
  assert.ok(ui.screen.getByRole("link", { name: "Ver mis colaboraciones ↗" }));
  assert.equal(
    calls.some((call) => call.method === "post"),
    false,
  );
});

test("crear proyecto solo crea perfiles propios, sin catálogo de modelos", async () => {
  setup("colectivo", "/proyectos/nuevo");
  await ui.screen.findByLabelText("Nombre del perfil");
  assert.equal(
    ui.screen.queryByRole("button", { name: "Usar un perfil como modelo" }),
    null,
  );
  // Ya no baja todos los perfiles del sistema para ofrecerlos como modelo.
  assert.equal(
    calls.some((call) => call.method === "get" && call.url === "/perfiles"),
    false,
  );
});

test("perfil nuevo usa el catálogo y no ofrece crear habilidades", async () => {
  const user = setup("colectivo", "/proyectos/nuevo");
  await user.type(
    await ui.screen.findByLabelText("Nombre del perfil"),
    "Desarrollo con Kotlin",
  );
  await user.type(ui.screen.getByLabelText("Cantidad de horas"), "4");
  assert.equal(
    ui.screen.queryByRole("button", {
      name: "¿No encontrás la tuya? Agregar habilidad",
    }),
    null,
  );
  const required = ui.screen.getByRole("group", {
    name: "Habilidades requeridas",
  });
  await user.click(
    ui.within(required).getByRole("checkbox", { name: "React" }),
  );
  assert.equal(
    calls.some((call) => call.method === "post" && call.url === "/perfiles"),
    false,
  );
  await user.click(
    ui.screen.getByRole("button", { name: "Guardar y agregar este perfil" }),
  );
  await ui.screen.findByText("1 perfil listo para asociar");
  assert.equal(
    calls.some((call) => call.method === "post" && call.url === "/habilidades"),
    false,
  );
  assert.deepEqual(
    calls.find((call) => call.method === "post" && call.url === "/perfiles")
      .body.habilidadesRequeridas,
    ["React"],
  );
  await user.click(
    ui.screen.getByRole("button", {
      name: "Quitar Desarrollo con Kotlin de esta selección",
    }),
  );
  assert.equal(ui.screen.queryByText("1 perfil listo para asociar"), null);
  // Quitar de la selección no borra el perfil en el backend.
  assert.equal(
    calls.some((call) => call.method === "delete"),
    false,
  );
});

test("paginación de proyectos conserva filtros y permite volver a la página anterior", async () => {
  const user = setup(
    "colaboradora",
    "/proyectos?page=2&q=Proyecto&compatibles=true",
  );
  for (let index = 2; index <= 13; index++)
    projects.push({
      ...projects[0],
      _id: `p${index}`,
      titulo: `Proyecto ${index}`,
    });
  await ui.screen.findByText("Mostrando 10–13 de 13");
  assert.equal(
    ui.screen.getAllByRole("link", { name: /Conocer el proyecto:/ }).length,
    4,
  );
  assert.equal(
    ui.screen.getByRole("checkbox", { name: "Compatibles con mis habilidades" })
      .checked,
    true,
  );
  await user.click(
    ui
      .within(
        ui.screen.getByRole("navigation", { name: "Páginas de proyectos" }),
      )
      .getByRole("button", { name: "Anterior" }),
  );
  await ui.screen.findByText("Mostrando 1–9 de 13");
  assert.equal(
    ui.screen.getByRole("searchbox", { name: "Buscar proyectos" }).value,
    "Proyecto",
  );
  assert.equal(
    ui.screen.getAllByRole("link", { name: /Conocer el proyecto:/ }).length,
    9,
  );
});

test("Mi espacio limita los proyectos de la vista previa y conserva acceso al listado completo", async () => {
  setup("colaboradora", "/mi-espacio");
  for (let index = 2; index <= 8; index++)
    projects.push({ ...projects[0], _id: `p${index}` });
  await ui.screen.findByText("Mostrando 3 de 8 proyectos.");
  assert.equal(
    ui.screen.getAllByRole("link", { name: /^Ver proyecto y perfiles:/ })
      .length,
    3,
  );
  assert.equal(
    ui.screen
      .getByRole("link", { name: "Ver todos los compatibles" })
      .getAttribute("href"),
    "/proyectos?compatibles=true",
  );
});

test("selector compartido valida el campo obligatorio y conserva su valor en FormData", async () => {
  let submitted;
  const user = userEvent.setup({ document });
  ui.render(
    React.createElement(
      "form",
      {
        onSubmit: (event) => {
          event.preventDefault();
          submitted = new FormData(event.currentTarget).get("tipo");
        },
      },
      React.createElement(
        "label",
        { htmlFor: "tipo-prueba" },
        "Tipo de prueba",
      ),
      React.createElement(
        SelectInput,
        { id: "tipo-prueba", name: "tipo", required: true, defaultValue: "" },
        React.createElement(
          "option",
          { value: "", disabled: true },
          "Elegí un tipo",
        ),
        React.createElement("option", { value: "ONG" }, "Organización"),
      ),
      React.createElement("button", { type: "submit" }, "Guardar selección"),
    ),
  );
  await user.click(
    ui.screen.getByRole("button", { name: "Guardar selección" }),
  );
  await ui.screen.findByRole("alert");
  assert.equal(submitted, undefined);
  assert.equal(
    document.activeElement,
    ui.screen.getByRole("combobox", { name: "Tipo de prueba" }),
  );
  await user.click(ui.screen.getByRole("combobox", { name: "Tipo de prueba" }));
  await user.click(
    await ui.screen.findByRole("option", { name: "Organización" }),
  );
  await user.click(
    ui.screen.getByRole("button", { name: "Guardar selección" }),
  );
  assert.equal(submitted, "ONG");
});

test("organización encuentra postulaciones, administración y página de avances desde el detalle", async () => {
  const user = setup("colectivo", "/proyectos/p1");
  const actions = await ui.screen.findByRole("navigation", {
    name: "Acciones del proyecto",
  });
  assert.equal(
    ui
      .within(actions)
      .getByRole("link", { name: "Revisar postulaciones" })
      .getAttribute("href"),
    "#solicitudes",
  );
  assert.ok(
    ui.screen.getByRole("button", { name: "Editar búsqueda de Frontend" }),
  );
  assert.equal(
    ui.screen.queryByRole("link", { name: "Administrar perfiles" }),
    null,
  );
  assert.ok(ui.screen.getByRole("region", { name: "Postulaciones recibidas" }));
  assert.ok(ui.screen.getByText("Organización comunidad", { exact: true }));
  await user.click(
    ui.within(actions).getByRole("link", { name: "Ver avances" }),
  );
  await ui.screen.findByRole("heading", {
    name: "Avances de Proyecto comunidad",
    level: 1,
  });
  assert.ok(ui.screen.getByRole("button", { name: "Registrar avance" }));
  await user.click(
    ui.screen.getByRole("link", { name: "← Volver al proyecto" }),
  );
  await ui.screen.findByRole("heading", {
    name: "Proyecto comunidad",
    level: 1,
  });
});

test("colaboradora puede consultar avances sin recibir controles de administración", async () => {
  const user = setup("colaboradora", "/proyectos/p1");
  const actions = await ui.screen.findByRole("navigation", {
    name: "Acciones del proyecto",
  });
  assert.equal(
    ui.within(actions).queryByRole("link", { name: "Revisar postulaciones" }),
    null,
  );
  await user.click(
    ui.within(actions).getByRole("link", { name: "Ver avances" }),
  );
  await ui.screen.findByRole("heading", {
    name: "Avances de Proyecto comunidad",
    level: 1,
  });
  assert.equal(
    ui.screen.queryByRole("button", { name: "Registrar avance" }),
    null,
  );
});

test("colaboradora lee mensajes completos desde Avisos sin una solapa Mensajes", async () => {
  setup("colaboradora", "/notificaciones");
  messages.push({
    _id: "m1",
    id_colectivo: "o1",
    id_colaboradora: "c1",
    contenido:
      "Hola, necesitamos ayuda con el diseño del sitio.\nPodemos coordinar el jueves.",
  });
  await ui.screen.findByText(/Hola, necesitamos ayuda con el diseño del sitio/);
  assert.ok(ui.screen.getByText("De: Organización comunidad"));
  const navigation = ui.within(
    ui.screen.getByRole("navigation", { name: "Mi cuenta" }),
  );
  assert.equal(
    navigation.queryByRole("link", { name: "Mensajes", exact: true }),
    null,
  );
  assert.equal(
    ui.screen.queryByRole("button", { name: "Marcar mensaje como leído" }),
    null,
  );
});

test("Avisos del colectivo enlaza las postulaciones pendientes al perfil correcto", async () => {
  setup("colectivo", "/notificaciones");
  applications.push({
    _id: "a1",
    id_proyecto: "p1",
    id_perfil: "f1",
    habilidades: ["s1"],
    anonima: true,
    estado: "pendiente",
  });
  const link = await ui.screen.findByRole("link", {
    name: "Revisar postulaciones de Frontend en Proyecto comunidad",
  });
  assert.equal(
    link.getAttribute("href"),
    "/proyectos/p1?perfil=f1#solicitudes",
  );
  assert.equal(
    ui
      .within(ui.screen.getByRole("navigation", { name: "Mi cuenta" }))
      .queryByRole("link", { name: "Mis colaboraciones", exact: true }),
    null,
  );
  assert.equal(
    calls.some(
      (call) => call.method === "post" && call.url.includes("notificaciones"),
    ),
    false,
  );
});

test("organización desvincula una participación desde el equipo del proyecto", async () => {
  const user = setup("colectivo", "/proyectos/p1");
  collaborations.push({
    _id: "co1",
    id_proyecto: "p1",
    id_perfil: "f1",
    id_colaboradora: "c1",
    anonima: false,
  });
  const button = await ui.screen.findByRole("button", {
    name: "Desvincular a Colaboradora del proyecto",
  });
  await user.click(button);
  assert.equal(
    calls.some((call) => call.method === "delete"),
    false,
  );
  await user.click(
    ui.screen.getByRole("button", { name: "Confirmar baja permanente" }),
  );
  await ui.screen.findByText("La participación se dio de baja del proyecto.");
  await ui.waitFor(() => assert.equal(collaborations.length, 0));
});

test("selector de localidad filtra el catálogo completo y conserva solo una selección válida", async () => {
  const { SearchableSelect } = await server.ssrLoadModule(
    "/src/shared/components/SearchableSelect.jsx",
  );
  const options = Array.from({ length: 150 }, (_, index) => ({
    id: `l${index + 1}`,
    nombre: `Localidad ${index + 1}`,
  }));
  function Harness() {
    const [value, setValue] = React.useState("");
    return React.createElement(
      "form",
      { "aria-label": "Localidad de prueba" },
      React.createElement(SearchableSelect, {
        label: "Localidad",
        name: "idLocalidad",
        required: true,
        options,
        value,
        onValueChange: setValue,
        getOptionLabel: (option) => option.nombre,
      }),
    );
  }
  ui.render(React.createElement(Harness));
  const user = userEvent.setup({ document });
  const input = ui.screen.getByRole("combobox", { name: /^Localidad/ });
  await user.type(input, "140");
  await user.click(
    await ui.screen.findByRole("option", {
      name: "Localidad 140",
      exact: true,
    }),
  );
  const form = ui.screen.getByRole("form", { name: "Localidad de prueba" });
  assert.equal(new FormData(form).get("idLocalidad"), "l140");
  await user.clear(input);
  await user.type(input, "Una localidad inventada");
  assert.equal(new FormData(form).get("idLocalidad"), "");
});

test("perfil creado pero no asociado conserva el editor y reintenta sin duplicar el alta", async () => {
  const user = setup("colectivo", "/proyectos/p1");
  const adapter = client.defaults.adapter;
  let associationFailed = false;
  client.defaults.adapter = async (config) => {
    if (config.method === "put" && config.url.endsWith("/perfiles/f2")) {
      if (!associationFailed) {
        associationFailed = true;
        throw new Error("Asociación no disponible");
      }
      projects[0].perfilesRequeridos.push("f2");
      return {
        status: 200,
        config,
        headers: {},
        data: { status: "success", data: projects[0] },
      };
    }
    if (config.method === "patch" && config.url === "/perfiles/f2")
      return {
        status: 200,
        config,
        headers: {},
        data: {
          status: "success",
          data: profiles.find((item) => item._id === "f2"),
        },
      };
    return adapter(config);
  };
  await user.click(
    await ui.screen.findByRole("button", { name: "Agregar perfil buscado" }),
  );
  await user.type(
    ui.screen.getByLabelText("Nombre del perfil"),
    "Nuevo puesto",
  );
  await user.type(ui.screen.getByLabelText("Cantidad de horas"), "3");
  await user.click(
    ui
      .within(ui.screen.getByRole("group", { name: "Habilidades requeridas" }))
      .getByRole("checkbox", { name: "React" }),
  );
  await user.click(
    ui.screen.getByRole("button", { name: "Crear y agregar perfil" }),
  );
  const retry = await ui.screen.findByRole("button", {
    name: "Guardar perfil",
    exact: true,
  });
  assert.equal(
    ui.screen.getByLabelText("Nombre del perfil").value,
    "Nuevo puesto",
  );
  await user.click(retry);
  await ui
    .within(ui.screen.getByRole("region", { name: "Perfiles buscados" }))
    .findByRole("heading", { name: "Nuevo puesto", exact: true });
  assert.equal(
    calls.filter((call) => call.method === "post" && call.url === "/perfiles")
      .length,
    1,
  );
  assert.equal(projects[0].perfilesRequeridos.includes("f2"), true);
});

test("leer mensajes desde una novedad limpia filtros de otro contexto", async () => {
  const user = setup(
    "colaboradora",
    "/notificaciones?tipo=novedades&q=Nuevo%20mensaje",
  );
  notices.push({
    _id: "n1",
    contenido: "Nuevo mensaje de Organización comunidad",
    leido: false,
  });
  messages.push({
    _id: "m1",
    id_colectivo: "o1",
    contenido: "Texto completo que no coincide con el filtro de novedades.",
  });
  await user.click(
    await ui.screen.findByRole("button", { name: "Leer mensajes recibidos" }),
  );
  await ui.screen.findByText(
    "Texto completo que no coincide con el filtro de novedades.",
  );
  assert.equal(
    ui.screen.getByRole("searchbox", { name: "Buscar en tus mensajes" })
      .value,
    "",
  );
});

test("registro conserva campos escritos mientras llega el catálogo de habilidades", async () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const user = setup(null, "/registro/colaboradora", (config) =>
    config.url === "/habilidades" ? gate : undefined,
  );
  try {
    await ui.screen.findByText("Cargando habilidades…");
    const alias = ui.screen.getByLabelText("¿Cómo querés aparecer?");
    assert.equal(alias.disabled, false);
    await user.type(alias, "Mi alias sin perder");
    assert.equal(
      ui.screen.getByRole("button", { name: "Crear cuenta" }).disabled,
      true,
    );
    await ui.act(async () => {
      release();
      await gate;
    });
    await ui.screen.findByRole("checkbox", { name: "React", exact: true });
    assert.equal(alias.value, "Mi alias sin perder");
    assert.equal(ui.screen.queryByText("Cargando habilidades…"), null);
    assert.equal(
      ui.screen.queryByRole("button", {
        name: "¿No encontrás la tuya? Agregar habilidad",
      }),
      null,
    );
    assert.equal(
      calls.some((call) => call.method === "post"),
      false,
    );
  } finally {
    release();
  }
});

test("detalle carga su distribución sin controles ficticios y conserva el esqueleto fuera del árbol accesible", async () => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  setup(null, "/proyectos/p1", () => gate);
  try {
    const loading = await ui.screen.findByText(
      "Cargando el proyecto, su equipo y perfiles…",
    );
    const status = loading.closest('[role="status"]');
    assert.ok(status);
    assert.equal(
      status.getAttribute("aria-busy"),
      null,
      "El estado debe anunciar la carga sin diferir el aviso hasta desmontarse",
    );
    assert.equal(status.querySelectorAll("a, button, input, select").length, 0);
    assert.ok(
      status.querySelector('[aria-hidden="true"] .project-detail-columns'),
    );
    await ui.act(async () => {
      release();
      await gate;
    });
    await ui.screen.findByRole("heading", {
      name: "Proyecto comunidad",
      level: 1,
    });
    assert.equal(
      ui.screen.queryByText("Cargando el proyecto, su equipo y perfiles…"),
      null,
    );
    assert.ok(document.querySelector(".project-detail-columns"));
  } finally {
    release();
  }
});

function setupProfileEditing(role, options = {}) {
  const user = setup(role, "/mi-perfil");
  const fallback = client.defaults.adapter;
  skillCatalog.push({ _id: "s2", codigo: "UX", titulo: "Diseño UX" });
  let person =
    role === "colectivo"
      ? {
          _id: "o1",
          nombre: "Organización comunidad",
          descripcion: "Causa original",
          tipo: "fundacion",
          ubicacion: { idLocalidad: "l1", direccion: "Calle original" },
        }
      : {
          _id: "c1",
          nombreFantasia: "Lucía",
          cuentaGit: "lucia-git",
          nombre: "Lucía",
          apellido: "Pérez",
          presentacion: "Mi presentación",
          pronombres: ["ella", "elle"],
          habilidades: options.missingSkill ? ["s-missing"] : ["s1"],
          aceptaNotificaciones: false,
        };
  const writes = [];
  const reply = (config, data) => ({
    config,
    status: 200,
    headers: {},
    data: { status: "success", data, totalPages: 1 },
  });
  client.defaults.adapter = async (config) => {
    if (config.method === "put") {
      const body = JSON.parse(config.data);
      writes.push({
        body,
        url: config.url,
        auth: config.headers.Authorization,
      });
      if (options.failure)
        throw new AxiosError(
          "Rechazado",
          "ERR_BAD_REQUEST",
          config,
          {},
          {
            status: options.failure.status,
            config,
            data: {
              status: "fail",
              message: options.failure.message || "Datos inválidos",
              details: options.failure.details,
            },
          },
        );
      person = {
        ...person,
        ...body,
        ...(role === "colaboradora"
          ? {
              habilidades: body.habilidades.map(
                (code) => skillCatalog.find((item) => item.codigo === code)._id,
              ),
            }
          : {}),
      };
      return reply(config, person);
    }
    if (config.url === "/ubicaciones/localidades") {
      if (options.locationFailure)
        throw new AxiosError(
          "No disponible",
          "ERR_BAD_RESPONSE",
          config,
          {},
          {
            status: 500,
            config,
            data: {
              status: "error",
              message: "Catálogo temporalmente no disponible",
            },
          },
        );
      return reply(config, [
        { id: "l1", name: "Rosario", province: { id: "82", name: "Santa Fe" } },
        {
          id: "l2",
          name: "Palermo",
          province: { id: "02", name: "Ciudad Autónoma de Buenos Aires" },
        },
      ]);
    }
    if (config.url === "/ubicaciones/provincias")
      return reply(config, [
        { id: "82", name: "Santa Fe" },
        { id: "02", name: "Ciudad Autónoma de Buenos Aires" },
      ]);
    if (config.url === "/colaboradoras") return reply(config, [person]);
    if (config.url === "/colectivos")
      return reply(config, role === "colectivo" ? [person] : []);
    // Mi perfil carga la cuenta propia por id.
    if (
      config.method === "get" &&
      /^\/(colaboradoras|colectivos)\/[^/]+$/.test(config.url)
    )
      return reply(config, person);
    return fallback(config);
  };
  return { user, writes };
}

test("edición de colaboradora precarga y guarda un solo campo sin borrar los demás", async () => {
  const { user, writes } = setupProfileEditing("colaboradora");
  await user.click(
    await ui.screen.findByRole("button", { name: "Editar mi perfil" }),
  );
  assert.equal(ui.screen.getByLabelText("Cuenta Git").readOnly, true);
  assert.equal(ui.screen.getByLabelText("Cuenta Git").value, "lucia-git");
  assert.equal(
    ui.screen.getByRole("checkbox", { name: "React", exact: true }).checked,
    true,
  );
  assert.equal(ui.screen.getByLabelText("Pronombres").value, "ella, elle");
  await user.clear(ui.screen.getByLabelText("Nombre de fantasía"));
  await user.type(
    ui.screen.getByLabelText("Nombre de fantasía"),
    "Lucía nueva",
  );
  await user.click(ui.screen.getByRole("button", { name: "Guardar cambios" }));
  await ui.screen.findByText("Guardamos los cambios de tu perfil.");
  assert.deepEqual(writes[0].body, {
    nombreFantasia: "Lucía nueva",
    nombre: "Lucía",
    apellido: "Pérez",
    presentacion: "Mi presentación",
    pronombres: ["ella", "elle"],
    habilidades: ["React"],
    aceptaNotificaciones: false,
  });
  assert.equal(writes[0].url, "/colaboradoras/c1");
  assert.ok(writes[0].auth);
  await ui.screen.findByRole("heading", { name: "Lucía nueva", exact: true });
  await user.click(ui.screen.getByRole("button", { name: "Editar mi perfil" }));
  assert.equal(
    ui.screen.getByLabelText("Nombre de fantasía").value,
    "Lucía nueva",
  );
});

test("colaboradora cambia todos los datos editables y puede quitar campos opcionales", async () => {
  const { user, writes } = setupProfileEditing("colaboradora");
  await user.click(
    await ui.screen.findByRole("button", { name: "Editar mi perfil" }),
  );
  for (const [label, value] of [
    ["Nombre de fantasía", "Alias"],
    ["Nombre", "Ana"],
    ["Apellido", "García"],
    ["Presentación", "Nueva presentación"],
    ["Pronombres", "elle"],
  ]) {
    const input = ui.screen.getByLabelText(label, { exact: true });
    await user.clear(input);
    await user.type(input, value);
  }
  await user.click(
    ui.screen.getByRole("checkbox", { name: "React", exact: true }),
  );
  await user.click(
    ui.screen.getByRole("checkbox", { name: "Diseño UX", exact: true }),
  );
  await user.click(
    ui.screen.getByRole("checkbox", { name: /Quiero recibir mensajes/ }),
  );
  await user.click(ui.screen.getByRole("button", { name: "Guardar cambios" }));
  await ui.screen.findByRole("heading", { name: "Alias", exact: true });
  assert.deepEqual(writes[0].body, {
    nombreFantasia: "Alias",
    nombre: "Ana",
    apellido: "García",
    presentacion: "Nueva presentación",
    pronombres: ["elle"],
    habilidades: ["UX"],
    aceptaNotificaciones: true,
  });
  await user.click(ui.screen.getByRole("button", { name: "Editar mi perfil" }));
  await user.clear(ui.screen.getByLabelText("Presentación"));
  await user.clear(ui.screen.getByLabelText("Pronombres"));
  await user.click(ui.screen.getByRole("button", { name: "Guardar cambios" }));
  await ui.screen.findByText("Guardamos los cambios de tu perfil.");
  assert.equal(writes[1].body.presentacion, "");
  assert.deepEqual(writes[1].body.pronombres, []);
});

test("organización precarga su localidad y actualiza descripción ubicación y tipo sin enviar el nombre", async () => {
  const { user, writes } = setupProfileEditing("colectivo");
  await user.click(
    await ui.screen.findByRole("button", { name: "Editar organización" }),
  );
  const location = await ui.screen.findByRole("combobox", {
    name: "Localidad",
    exact: true,
  });
  await ui.waitFor(() => assert.equal(location.value, "Rosario · Santa Fe"));
  assert.equal(
    ui.screen.getByLabelText("Nombre de la organización").readOnly,
    true,
  );
  await user.clear(ui.screen.getByLabelText("Descripción", { exact: true }));
  await user.type(
    ui.screen.getByLabelText("Descripción", { exact: true }),
    "Causa actualizada",
  );
  await user.clear(ui.screen.getByLabelText("Dirección"));
  await user.type(ui.screen.getByLabelText("Dirección"), "Nueva dirección");
  await user.click(
    ui.screen.getByRole("combobox", { name: "Tipo de organización" }),
  );
  await user.click(
    await ui.screen.findByRole("option", { name: "ONG", exact: true }),
  );
  await user.clear(location);
  await user.type(location, "Palermo");
  await user.click(
    await ui.screen.findByRole("option", {
      name: "Palermo · Ciudad Autónoma de Buenos Aires",
    }),
  );
  await user.click(ui.screen.getByRole("button", { name: "Guardar cambios" }));
  await ui.screen.findByText("Guardamos los cambios de tu perfil.");
  assert.deepEqual(writes[0].body, {
    descripcion: "Causa actualizada",
    tipo: "ONG",
    ubicacion: { idLocalidad: "l2", direccion: "Nueva dirección" },
  });
  assert.equal(writes[0].url, "/colectivos/o1");
  await ui.screen.findByText("Causa actualizada");
  await ui.screen.findByText(/Nueva dirección/);
});

test("errores 400 por campo y 403 conservan el formulario y permiten reintentar", async () => {
  for (const status of [400, 403]) {
    const options = {
      failure: {
        status,
        details:
          status === 400
            ? [{ campo: "nombreFantasia", mensaje: "El alias no es válido" }]
            : undefined,
      },
    };
    const { user, writes } = setupProfileEditing("colaboradora", options);
    await user.click(
      await ui.screen.findByRole("button", { name: "Editar mi perfil" }),
    );
    await user.click(
      ui.screen.getByRole("button", { name: "Guardar cambios" }),
    );
    const error = await ui.screen.findByRole("alert");
    assert.match(
      error.textContent,
      status === 400 ? /Datos inválidos/ : /no tiene permiso/,
    );
    assert.equal(ui.screen.getByLabelText("Nombre de fantasía").value, "Lucía");
    if (status === 400) {
      assert.equal(
        ui.screen
          .getByLabelText("Nombre de fantasía")
          .getAttribute("aria-invalid"),
        "true",
      );
      await ui.waitFor(() =>
        assert.equal(
          document.activeElement,
          ui.screen.getByLabelText("Nombre de fantasía"),
        ),
      );
    }
    const correctedAlias = ui.screen.getByLabelText("Nombre de fantasía");
    await user.clear(correctedAlias);
    await user.type(correctedAlias, "Alias corregido");
    assert.equal(correctedAlias.value, "Alias corregido");
    assert.equal(document.activeElement, correctedAlias);
    options.failure = null;
    await user.click(
      ui.screen.getByRole("button", { name: "Guardar cambios" }),
    );
    await ui.screen.findByText("Guardamos los cambios de tu perfil.");
    assert.equal(writes.length, 2);
    ui.cleanup();
  }
});

test("fallo de localidades conserva el borrador y se recupera sin recargar la página", async () => {
  const options = { locationFailure: true };
  const { user, writes } = setupProfileEditing("colectivo", options);
  await user.click(
    await ui.screen.findByRole("button", { name: "Editar organización" }),
  );
  await ui.screen.findByRole("alert");
  await user.clear(ui.screen.getByLabelText("Descripción", { exact: true }));
  await user.type(
    ui.screen.getByLabelText("Descripción", { exact: true }),
    "Borrador conservado",
  );
  assert.equal(
    ui.screen.getByRole("button", { name: "Guardar cambios" }).disabled,
    true,
  );
  assert.equal(writes.length, 0);
  options.locationFailure = false;
  await user.click(
    ui.screen.getByRole("button", { name: "Volver a intentar" }),
  );
  await ui.screen.findByRole("combobox", { name: "Localidad", exact: true });
  assert.equal(
    ui.screen.getByLabelText("Descripción", { exact: true }).value,
    "Borrador conservado",
  );
  await user.click(ui.screen.getByRole("button", { name: "Guardar cambios" }));
  await ui.screen.findByText("Guardamos los cambios de tu perfil.");
  assert.deepEqual(writes[0].body.ubicacion, {
    idLocalidad: "l1",
    direccion: "Calle original",
  });
});

test("cancelar edición no envía PUT y una habilidad no resoluble bloquea el guardado", async () => {
  const { user, writes } = setupProfileEditing("colaboradora");
  await user.click(
    await ui.screen.findByRole("button", { name: "Editar mi perfil" }),
  );
  await user.clear(ui.screen.getByLabelText("Nombre de fantasía"));
  await user.type(
    ui.screen.getByLabelText("Nombre de fantasía"),
    "Sin guardar",
  );
  await user.click(ui.screen.getByRole("button", { name: "Cancelar edición" }));
  await ui.screen.findByRole("heading", { name: "Lucía", exact: true });
  assert.equal(writes.length, 0);
  assert.equal(
    document.activeElement,
    ui.screen.getByRole("button", { name: "Editar mi perfil" }),
  );
  ui.cleanup();
  const missing = setupProfileEditing("colaboradora", { missingSkill: true });
  await missing.user.click(
    await ui.screen.findByRole("button", { name: "Editar mi perfil" }),
  );
  assert.match(
    (await ui.screen.findByRole("alert")).textContent,
    /resolver todas tus habilidades/,
  );
  assert.equal(
    ui.screen.queryByRole("button", { name: "Guardar cambios" }),
    null,
  );
  assert.equal(missing.writes.length, 0);
});
