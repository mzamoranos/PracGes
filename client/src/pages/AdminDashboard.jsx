import React, { useState } from "react";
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

const initialForm = {
  dni: "",
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
  password: "",
  nif: "",
};

const AdminDashboard = () => {
  const [userType, setUserType] = useState("alumno");
  const [formData, setFormData] = useState(initialForm);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  function handleUserTypeChange(event) {
    setUserType(event.target.value);
    setStatus({ type: "", message: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", message: "" });
    setIsSubmitting(true);

    const payload = {
      dni: formData.dni.trim().toUpperCase(),
      nombre: formData.nombre.trim(),
      apellidos: formData.apellidos.trim(),
      email: formData.email.trim(),
      telefono: formData.telefono.trim(),
      password: formData.password,
    };

    if (userType === "tutor_empresa" && formData.nif.trim()) {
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

      setFormData(initialForm);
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

  return (
  <div className="admin-page">
    <Navbar />

    <main className="admin-main">
      <header className="admin-hero">
        <p className="admin-eyebrow">Administración</p>
        <h1>Gestión de usuarios</h1>
        <p>
          Crea cuentas para alumnos, tutores profesores y tutores de empresa.
        </p>
      </header>

      <section className="admin-panel" aria-labelledby="admin-form-title">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Nuevo registro</p>
            <h2 id="admin-form-title">Alta de usuario</h2>
            <p>Completa los datos para crear una cuenta.</p>
          </div>
          <span className="admin-panel-mark" aria-hidden="true">
            +
          </span>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>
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
            <p className="admin-help">
              Selecciona el perfil que tendrá la nueva cuenta.
            </p>
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="dni">DNI</label>
              <input
                id="dni"
                name="dni"
                value={formData.dni}
                onChange={handleChange}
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
                onChange={handleChange}
                autoComplete="given-name"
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
                onChange={handleChange}
                autoComplete="family-name"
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
                onChange={handleChange}
                autoComplete="email"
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
                onChange={handleChange}
                autoComplete="tel"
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
                onChange={handleChange}
                autoComplete="new-password"
                required
                className="admin-input"
              />
            </div>

            {userType === "tutor_empresa" && (
              <div className="admin-field admin-field-full">
                <label htmlFor="nif">NIF de la empresa</label>
                <input
                  id="nif"
                  name="nif"
                  value={formData.nif}
                  onChange={handleChange}
                  autoCapitalize="characters"
                  maxLength={9}
                  className="admin-input"
                />
                <p className="admin-help">Campo opcional.</p>
              </div>
            )}
          </div>

          {status.message && (
            <p
              className={`admin-status ${status.type}`}
              role={status.type === "error" ? "alert" : "status"}
            >
              {status.message}
            </p>
          )}

          <div className="admin-form-actions">
            <button
              type="submit"
              className="admin-submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Guardando..."
                : `Crear ${USER_TYPES[userType].label.toLowerCase()}`}
            </button>
          </div>
        </form>
      </section>
    </main>

    <Footer />
  </div>
);
};

export default AdminDashboard;