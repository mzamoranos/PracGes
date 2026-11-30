import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import {
  API_BASE_URL,
  getDefaultDashboardRoute,
  setAuthSession,
  validateSession,
} from "../utils/auth";
import "./LoginPage.css";

const LoginPage = () => {
  const [dni, setDni] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function redirectIfLoggedIn() {
      const session = await validateSession();

      if (isMounted && session.isValid && session.user?.rol) {
        navigate(getDefaultDashboardRoute(session.user.rol), { replace: true });
      }
    }

    redirectIfLoggedIn();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dni: dni.trim().toUpperCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.token || !data.rol) {
        throw new Error(data.message || "Credenciales incorrectas");
      }

      setAuthSession({
        token: data.token,
        rol: data.rol,
      });

      navigate(getDefaultDashboardRoute(data.rol), { replace: true });
    } catch (err) {
      setError(err.message || "DNI o contrasena incorrectos");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
  <div className="login-page">
    <Navbar />

    <main className="login-main">
      <section className="login-intro">
        <p className="login-eyebrow">Plataforma de prácticas</p>
        <h1>Tu espacio de prácticas, en un solo lugar.</h1>
        <p className="login-intro-text">
          Accede a tu cuenta para consultar el panel y las herramientas
          disponibles según tu perfil.
        </p>
      </section>

      <section className="login-card" aria-labelledby="login-title">
        <div className="login-card-header">
          
          <p className="login-eyebrow">Bienvenido/a</p>
          <h2 id="login-title">Iniciar sesión</h2>
          <p>Introduce tus datos para continuar.</p>
        </div>

        <form
          className="login-form"
          onSubmit={handleSubmit}
          aria-busy={isSubmitting}
        >
          <div className="login-field">
            <label htmlFor="dni">DNI</label>
            <input
              className="login-input"
              type="text"
              id="dni"
              value={dni}
              onChange={(event) => setDni(event.target.value.toUpperCase())}
              placeholder="Ej.: 12345678A"
              autoComplete="username"
              autoCapitalize="characters"
              maxLength={9}
              required
            />
          </div>

          <div className="login-field">
            <label htmlFor="password">Contraseña</label>
            <input
              className="login-input"
              type="password"
              id="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Introduce tu contraseña"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="login-spinner" aria-hidden="true" />
                Comprobando datos...
              </>
            ) : (
              "Entrar"
            )}
          </button>
        </form>

        <p className="login-secure-note">
          Tus credenciales se utilizan para acceder a tu cuenta.
        </p>
      </section>
    </main>

    <Footer />
  </div>
);
};

export default LoginPage;
