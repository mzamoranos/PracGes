import React, { useEffect, useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { fetchWithAuth } from "../utils/auth";
import "./AdminDashboard.css";

const USER_TYPES = {
  alumno: {
    label: "Alumno",
    endpoint: "/admin/alumnos",
  },
  tutor_profesor: {
    label: "Tutor profesor",
    endpoint: "/admin/tutores-profesores",
  },
  tutor_empresa: {
    label: "Tutor empresa",
    endpoint: "/admin/tutores-empresas",
  },
};

const CONSULTA_TYPES = {
  alumnos: {
    label: "Alumnos",
    endpoint: "/admin/alumnos",
    columns: [
      { key: "dni", label: "DNI" },
      { key: "nombre", label: "Nombre" },
      { key: "apellidos", label: "Apellidos" },
      { key: "email", label: "Email" },
      { key: "telefono", label: "Teléfono" },
    ],
  },
  tutoresProfesores: {
    label: "Tutores profesores",
    endpoint: "/admin/tutores-profesores",
    columns: [
      { key: "dni", label: "DNI" },
      { key: "nombre", label: "Nombre" },
      { key: "apellidos", label: "Apellidos" },
      { key: "email", label: "Email" },
      { key: "telefono", label: "Teléfono" },
    ],
  },
  tutoresEmpresas: {
    label: "Tutores de empresa",
    endpoint: "/admin/tutores-empresas",
    columns: [
      { key: "dni", label: "DNI" },
      { key: "nombre", label: "Nombre" },
      { key: "apellidos", label: "Apellidos" },
      { key: "email", label: "Email" },
      { key: "telefono", label: "Teléfono" },
      { key: "nif", label: "NIF empresa" },
    ],
  },
  empresas: {
    label: "Empresas",
    endpoint: "/admin/empresas",
    columns: [
      { key: "nif", label: "NIF" },
      { key: "nombre", label: "Empresa" },
      { key: "email", label: "Email" },
      { key: "telefono", label: "Teléfono" },
      { key: "direccion", label: "Dirección" },
    ],
  },
};

const initialUserForm = {
  dni: "",
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
  password: "",
  nif: "",
};

const initialEmpresaForm = {
  nif: "",
  nombre: "",
  direccion: "",
  telefono: "",
  email: "",
};

const AdminDashboard = () => {
  const [section, setSection] = useState("cuentas");
  const [userType, setUserType] = useState("alumno");
  const [formData, setFormData] = useState(initialUserForm);
  const [empresas, setEmpresas] = useState([]);
  const [empresaForm, setEmpresaForm] = useState(initialEmpresaForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [empresaStatus, setEmpresaStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCreatingEmpresa, setIsCreatingEmpresa] = useState(false);
  const [isLoadingEmpresas, setIsLoadingEmpresas] = useState(true);
  const [consultaTipo, setConsultaTipo] = useState("alumnos");
  const [consultaRows, setConsultaRows] = useState([]);
  const [consultaLoading, setConsultaLoading] = useState(false);
  const [consultaError, setConsultaError] = useState("");
  const [consultaFilter, setConsultaFilter] = useState("");

 useEffect(() => {
  let isMounted = true;

  async function loadEmpresas() {
    setIsLoadingEmpresas(true);

    try {
      const response = await fetchWithAuth("/admin/empresas");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No se pudieron cargar las empresas");
      }

      if (isMounted) {
        setEmpresas(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      if (isMounted) {
        setEmpresaStatus({
          type: "error",
          message: error.message || "No se pudieron cargar las empresas",
        });
      }
    } finally {
      if (isMounted) {
        setIsLoadingEmpresas(false);
      }
    }
  }

  loadEmpresas();

  return () => {
    isMounted = false;
  };
}, []);

useEffect(() => {
  if (section !== "consulta") return;

  let isMounted = true;

  async function loadRecords() {
    setConsultaLoading(true);
    setConsultaError("");

    try {
      const response = await fetchWithAuth(
        CONSULTA_TYPES[consultaTipo].endpoint
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No se pudieron cargar los datos");
      }

      if (!Array.isArray(data)) {
        throw new Error("La respuesta del servidor no es una lista");
      }

      if (isMounted) {
        setConsultaRows(data);
      }
    } catch (error) {
      if (isMounted) {
        setConsultaRows([]);
        setConsultaError(error.message || "No se pudieron cargar los datos");
      }
    } finally {
      if (isMounted) {
        setConsultaLoading(false);
      }
    }
  }

  loadRecords();

  return () => {
    isMounted = false;
  };
}, [section, consultaTipo]);

  const filteredRows = consultaRows.filter((row) =>
  Object.values(row).some((value) =>
    String(value ?? "")
      .toLowerCase()
      .includes(consultaFilter.toLowerCase())
  )
);

  function handleUserChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function handleEmpresaChange(event) {
    const { name, value } = event.target;
    setEmpresaForm((current) => ({ ...current, [name]: value }));
  }

  function handleUserTypeChange(event) {
    setUserType(event.target.value);
    setFormData((current) => ({ ...current, nif: "" }));
    setStatus({ type: "", message: "" });
  }

  async function handleUserSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    setIsSubmitting(true);

    const payload = {
      dni: formData.dni.trim().toUpperCase(),
      nombre: formData.nombre.trim(),
      apellidos: formData.apellidos.trim(),
      email: formData.email.trim().toLowerCase(),
      telefono: formData.telefono.trim(),
      password: formData.password,
    };

    if (userType === "tutor_empresa") {
      payload.nif = formData.nif.trim().toUpperCase();
    }

    try {
      const response = await fetchWithAuth(USER_TYPES[userType].endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No se pudo crear el usuario");
      }

      setFormData(initialUserForm);
      setStatus({
        type: "success",
        message: `${USER_TYPES[userType].label} creado correctamente`,
      });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.message || "No se pudo crear el usuario",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleEmpresaSubmit(event) {
    event.preventDefault();
    setEmpresaStatus({ type: "", message: "" });
    setIsCreatingEmpresa(true);

    const payload = {
      nif: empresaForm.nif.trim().toUpperCase(),
      nombre: empresaForm.nombre.trim(),
      direccion: empresaForm.direccion.trim(),
      telefono: empresaForm.telefono.trim(),
      email: empresaForm.email.trim().toLowerCase(),
    };

    try {
      const response = await fetchWithAuth("/admin/empresas", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No se pudo crear la empresa");
      }

      setEmpresas((current) =>
        [...current, data].sort((a, b) => a.nombre.localeCompare(b.nombre))
      );
      setFormData((current) => ({ ...current, nif: data.nif }));
      setEmpresaForm(initialEmpresaForm);
      setEmpresaStatus({
        type: "success",
        message: "Empresa creada. Ya puedes seleccionarla para un tutor.",
      });
    } catch (error) {
      setEmpresaStatus({
        type: "error",
        message: error.message || "No se pudo crear la empresa",
      });
    } finally {
      setIsCreatingEmpresa(false);
    }
  }

  return (
    <div className="admin-page">
      <Navbar />

      <main className="admin-main">
        <header className="admin-hero">
          <h1>Gestión Base de datos</h1>
        </header>

        <div className="admin-section-switcher" role="group" label="Secciones de gestión">
          <button
            type="button"
            aria-pressed={section === "cuentas"}
            className={section === "cuentas" ? "active" : ""}
            onClick={() => setSection("cuentas")}
          >
            <span>Usuarios</span>
           
          </button>
          <button
            type="button"
            aria-pressed={section === "empresas"}
            className={section === "empresas" ? "active" : ""}
            onClick={() => setSection("empresas")}
          >
            <span>Empresas</span>
          
          </button>
          <button
            type="button"
            aria-pressed={section === "consulta"}
            className={section === "consulta" ? "active" : ""}
            onClick={() => { setSection("consulta");
            setConsultaFilter(""); }}
          >
            <span>Consulta</span>
           
          </button>
        </div>

        {section === "cuentas" && (
          <section className="admin-panel" aria-labelledby="accounts-title">
            <div className="admin-panel-header">
              <div>
                <p className="admin-eyebrow">Alta de usuario</p>
                 <p >Introduce los datos de un nuevo usuario en la Base de datos</p>
              </div>
            </div>

            <form className="admin-form" onSubmit={handleUserSubmit}>
              <div className="admin-field admin-field-full">
                <label htmlFor="userType">Tipo de usuario</label>
                <select
                  id="userType"
                  value={userType}
                  onChange={handleUserTypeChange}
                  className="admin-input"
                >
                  {Object.entries(USER_TYPES).map(([value, config]) => (
                    <option key={value} value={value}>
                      {config.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-form-grid">
                <div className="admin-field">
                  <label htmlFor="dni">DNI</label>
                  <input
                    id="dni"
                    name="dni"
                    value={formData.dni}
                    onChange={handleUserChange}
                    autoCapitalize="characters"
                    maxLength={9}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="nombre">Nombre</label>
                  <input
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleUserChange}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="apellidos">Apellidos</label>
                  <input
                    id="apellidos"
                    name="apellidos"
                    value={formData.apellidos}
                    onChange={handleUserChange}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="email">Correo electrónico</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleUserChange}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="telefono">Teléfono</label>
                  <input
                    id="telefono"
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleUserChange}
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="password">Contraseña inicial</label>
                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleUserChange}
                    autoComplete="new-password"
                    required
                    className="admin-input"
                  />
                </div>

                {userType === "tutor_empresa" && (
                  <div className="admin-field admin-field-full">
                    <label htmlFor="nif">Empresa asociada</label>
                    <select
                      id="nif"
                      name="nif"
                      value={formData.nif}
                      onChange={handleUserChange}
                      required
                      disabled={isLoadingEmpresas || empresas.length === 0}
                      className="admin-input"
                    >
                      <option value="">
                        {isLoadingEmpresas
                          ? "Cargando empresas..."
                          : "Selecciona una empresa"}
                      </option>
                      {empresas.map((empresa) => (
                        <option key={empresa.nif} value={empresa.nif}>
                          {empresa.nombre} — {empresa.nif}
                        </option>
                      ))}
                    </select>
                    {empresas.length === 0 && !isLoadingEmpresas && (
                      <p className="admin-help">
                        Primero registra una empresa en la sección Empresas.
                      </p>
                    )}
                  </div>
                )}
              </div>

              {status.message && (
                <p className={`admin-status ${status.type}`} role="status">
                  {status.message}
                </p>
              )}

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="admin-submit"
                  disabled={
                    isSubmitting ||
                    (userType === "tutor_empresa" && empresas.length === 0)
                  }
                >
                  {isSubmitting
                    ? "Guardando..."
                    : `Crear ${USER_TYPES[userType].label.toLowerCase()}`}
                </button>
              </div>
            </form>
          </section>
        )}

        {section === "empresas" && (
          <section className="admin-panel" aria-labelledby="companies-title">
            <div className="admin-panel-header">
              <div>
                <p className="admin-eyebrow">Alta de Empresas</p>
                 <p>Introduce los datos de una nueva empresa en la Base de datos</p>
                 </div>
            </div>

            <form className="admin-form" onSubmit={handleEmpresaSubmit}>
              <h3 className="admin-subheading">Registrar empresa</h3>

              <div className="admin-form-grid">
                <div className="admin-field">
                  <label htmlFor="empresa-nif">NIF</label>
                  <input
                    id="empresa-nif"
                    name="nif"
                    value={empresaForm.nif}
                    onChange={handleEmpresaChange}
                    autoCapitalize="characters"
                    maxLength={9}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="empresa-nombre">Nombre</label>
                  <input
                    id="empresa-nombre"
                    name="nombre"
                    value={empresaForm.nombre}
                    onChange={handleEmpresaChange}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="empresa-email">Correo electrónico</label>
                  <input
                    id="empresa-email"
                    type="email"
                    name="email"
                    value={empresaForm.email}
                    onChange={handleEmpresaChange}
                    required
                    className="admin-input"
                  />
                </div>

                <div className="admin-field">
                  <label htmlFor="empresa-telefono">Teléfono</label>
                  <input
                    id="empresa-telefono"
                    type="tel"
                    name="telefono"
                    value={empresaForm.telefono}
                    onChange={handleEmpresaChange}
                    className="admin-input"
                  />
                </div>

                <div className="admin-field admin-field-full">
                  <label htmlFor="empresa-direccion">Dirección</label>
                  <input
                    id="empresa-direccion"
                    name="direccion"
                    value={empresaForm.direccion}
                    onChange={handleEmpresaChange}
                    className="admin-input"
                  />
                </div>
              </div>

              {empresaStatus.message && (
                <p
                  className={`admin-status ${empresaStatus.type}`}
                  role={empresaStatus.type === "error" ? "alert" : "status"}
                >
                  {empresaStatus.message}
                </p>
              )}

              <div className="admin-form-actions">
                <button
                  type="submit"
                  className="admin-submit"
                  disabled={isCreatingEmpresa}
                >
                  {isCreatingEmpresa ? "Guardando..." : "Guardar nueva empresa"}
                </button>
              </div>
            </form>

            <div className="admin-company-list">
              <h3 className="admin-subheading">Empresas registradas</h3>

              {isLoadingEmpresas ? (
                <p className="admin-help">Cargando empresas...</p>
              ) : empresas.length === 0 ? (
                <p className="admin-empty">
                  Aún no hay empresas registradas.
                </p>
              ) : (
                <div className="admin-table-scroll">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Empresa</th>
                        <th>NIF</th>
                        <th>Email</th>
                        <th>Teléfono</th>
                      </tr>
                    </thead>
                    <tbody>
                      {empresas.map((empresa) => (
                        <tr key={empresa.nif}>
                          <td>{empresa.nombre}</td>
                          <td>{empresa.nif}</td>
                          <td>{empresa.email}</td>
                          <td>{empresa.telefono || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
          )}
          {section === "consulta" && (
  <section className="admin-panel" aria-labelledby="consulta-title">
    <div className="admin-panel-header">
      <div>
        <p className="admin-eyebrow">Consulta a la Base de datos</p>
       
        <p>Busca alumnos, tutores y empresas registradas.</p>
      </div>
    </div>

    <div className="admin-consulta-controls">
      <div className="admin-field">
        <label htmlFor="consulta-tipo">Tipo de registro</label>
        <select
          id="consulta-tipo"
          className="admin-input"
          value={consultaTipo}
          onChange={(event) => {
            setConsultaTipo(event.target.value);
            setConsultaFilter("");
          }}
        >
          {Object.entries(CONSULTA_TYPES).map(([key, config]) => (
            <option key={key} value={key}>
              {config.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-field">
        <label htmlFor="consulta-buscar">Buscar</label>
        <input
          id="consulta-buscar"
          className="admin-input"
          value={consultaFilter}
          onChange={(event) => setConsultaFilter(event.target.value)}
          placeholder="Buscar por nombre, DNI, NIF o email"
        />
      </div>
    </div>

    <div className="admin-company-list">
      {consultaLoading ? (
        <p className="admin-help" role="status">Cargando registros...</p>
      ) : consultaError ? (
        <p className="admin-status error" role="alert">{consultaError}</p>
      ) : filteredRows.length === 0 ? (
        <p className="admin-empty">No se encontraron registros.</p>
      ) : (
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                {CONSULTA_TYPES[consultaTipo].columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, index) => (
                <tr key={row.dni || row.nif || index}>
                  {CONSULTA_TYPES[consultaTipo].columns.map((column) => (
                    <td key={column.key}>{row[column.key] || "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </section>
)}
        
      </main>

      <Footer />
    </div>
  );
};

export default AdminDashboard;