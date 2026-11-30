import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { fetchWithAuth } from "../utils/auth";
import "./Dashboard.css";

const EmpresaDashboard = () => {
  const navigate = useNavigate();
  const [empresaTutor, setEmpresaTutor] = useState({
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
        const response = await fetchWithAuth("/empresa/me");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "No se pudo cargar el perfil.");
        }

        if (isMounted) {
          setEmpresaTutor(data);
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

  const iniciales = `${empresaTutor.nombre?.[0] || ""}${empresaTutor.apellidos?.[0] || ""}`;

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
              <p className="dashboard-eyebrow">Área de empresa</p>
              <h1>
                ¡Hola{empresaTutor.nombre ? `, ${empresaTutor.nombre}` : ""}!
              </h1>
              <p>
                Bienvenido a tu espacio para colaborar en el seguimiento de las
                prácticas.
              </p>
            </header>

            <section className="dashboard-card" aria-labelledby="profile-title">
              <div className="dashboard-card-heading">
                <div className="dashboard-avatar" aria-hidden="true">
                  {iniciales || "E"}
                </div>

                <div>
                  <p className="dashboard-eyebrow">Tu cuenta</p>
                  <h2 id="profile-title">
                    {[empresaTutor.nombre, empresaTutor.apellidos]
                      .filter(Boolean)
                      .join(" ") || "Perfil de empresa"}
                  </h2>
                </div>

                <span className="dashboard-role">Tutor de empresa</span>
              </div>

              <div className="dashboard-details">
                <div className="dashboard-detail">
                  <span className="dashboard-detail-label">DNI</span>
                  <strong>{empresaTutor.dni || "No disponible"}</strong>
                </div>

                <div className="dashboard-detail">
                  <span className="dashboard-detail-label">Teléfono</span>
                  <strong>{empresaTutor.telefono || "No disponible"}</strong>
                </div>
              </div>
            </section>

            <p className="dashboard-note">
              Gracias por colaborar en la formación del alumnado.
            </p>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default EmpresaDashboard;