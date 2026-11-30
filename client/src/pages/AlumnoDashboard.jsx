import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { fetchWithAuth } from "../utils/auth";
import "./Dashboard.css";

const AlumnoDashboard = () => {
  const navigate = useNavigate();

  const [userData, setUserData] = useState({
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
        const response = await fetchWithAuth("/alumno/me");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "No se pudo cargar el perfil.");
        }

        if (isMounted) {
          setUserData(data);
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

  const iniciales = `${userData.nombre?.[0] || ""}${userData.apellidos?.[0] || ""}`;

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
              <p className="dashboard-eyebrow">Área del alumno</p>
              <h1>
                ¡Hola{userData.nombre ? `, ${userData.nombre}` : ""}!
              </h1>
              <p>
                Consulta tu información personal desde tu espacio de alumno.
              </p>
            </header>

            <section className="dashboard-card" aria-labelledby="profile-title">
              <div className="dashboard-card-heading">
                <div className="dashboard-avatar" aria-hidden="true">
                  {iniciales || "A"}
                </div>

                <div>
                  <p className="dashboard-eyebrow">Tu cuenta</p>
                  <h2 id="profile-title">
                    {[userData.nombre, userData.apellidos]
                      .filter(Boolean)
                      .join(" ") || "Perfil del alumno"}
                  </h2>
                </div>

                <span className="dashboard-role">Alumno</span>
              </div>

              <div className="dashboard-details">
                <div className="dashboard-detail">
                  <span className="dashboard-detail-label">DNI</span>
                  <strong>{userData.dni || "No disponible"}</strong>
                </div>

                <div className="dashboard-detail">
                  <span className="dashboard-detail-label">Teléfono</span>
                  <strong>{userData.telefono || "No disponible"}</strong>
                </div>
              </div>
            </section>

            <p className="dashboard-note">
              Tus datos se muestran según la sesión iniciada.
            </p>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default AlumnoDashboard;