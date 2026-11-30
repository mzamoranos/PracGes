import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { fetchWithAuth } from "../utils/auth";
import "./Dashboard.css";

const ProfesorDashboard = () => {
  const navigate = useNavigate();
  const [profesor, setProfesor] = useState({
    dni: "",
    nombre: "",
    apellidos: "",
    telefono: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        const response = await fetchWithAuth("/profesor/me");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "No se pudo cargar el perfil.");
        }

        if (isMounted) {
          setProfesor(data);
        }
      } catch (err) {
        if (!isMounted) return;

        if (/sesión/i.test(err.message)) {
          navigate("/login", { replace: true });
        } else {
          setError(err.message || "No se pudo cargar el perfil.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const iniciales = `${profesor.nombre?.[0] || ""}${profesor.apellidos?.[0] || ""}`;

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-main">
        {isLoading ? (
          <div className="dashboard-state" role="status">
            <span className="dashboard-spinner" aria-hidden="true" />
            <p>Cargando tu perfil...</p>
          </div>
        ) : error ? (
          <div className="dashboard-state dashboard-state-error" role="alert">
            <h1>No se pudo cargar el perfil</h1>
            <p>{error}</p>
          </div>
        ) : (
          <>
            <header className="dashboard-hero">
              <p className="dashboard-eyebrow">Área del profesor</p>
              <h1>
                ¡Hola{profesor.nombre ? `, ${profesor.nombre}` : ""}!
              </h1>
              <p>
                Bienvenido a tu espacio para supervisar las prácticas del alumnado.
              </p>
            </header>

            <section className="dashboard-card" aria-labelledby="profile-title">
              <div className="dashboard-card-heading">
                <div className="dashboard-avatar" aria-hidden="true">
                  {iniciales || "P"}
                </div>

                <div>
                  <p className="dashboard-eyebrow">Tu cuenta</p>
                  <h2 id="profile-title">
                    {[profesor.nombre, profesor.apellidos]
                      .filter(Boolean)
                      .join(" ") || "Perfil del profesor"}
                  </h2>
                </div>

                <span className="dashboard-role">Profesor</span>
              </div>

              <div className="dashboard-details">
                <div className="dashboard-detail">
                  <span className="dashboard-detail-label">DNI</span>
                  <strong>{profesor.dni || "No disponible"}</strong>
                </div>

                <div className="dashboard-detail">
                  <span className="dashboard-detail-label">Teléfono</span>
                  <strong>{profesor.telefono || "No disponible"}</strong>
                </div>
              </div>
            </section>

            <p className="dashboard-note">
              Gracias por acompañar y supervisar las prácticas.
            </p>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ProfesorDashboard;