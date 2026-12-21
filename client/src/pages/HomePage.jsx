import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import logo from "../images/Logo.png";
import "./HomePage.css";

const HomePage = () => {
  return (
    <div className="home-page">
      <Navbar />

      <main className="home-main">
        <section className="home-hero">
          <div className="home-copy">
            <p className="home-eyebrow">Formación profesional dual</p>
            <h1 className="home-title">Bienvenido a GesPrac</h1>
            <p className="home-text">
              Una forma más sencilla de gestionar las prácticas de empresa,
              conectar alumnos - empresa - centro educativo y organizar la documentación,
              evaluación y el seguimiento.
            </p>
          </div>

          <div className="home-brand">
            <img src={logo} alt="GesPrac" className="home-logo" />
          </div>
        </section>

        <section className="home-audience" aria-label="Comunidad GesPrac">
          <article className="home-audience-card">
      
            <h2>Alumnado</h2>
            <p>Registra y consulta la actividad realizada durante las prácticas.</p>
          </article>

          <article className="home-audience-card">
          
            <h2>Empresas</h2>
            <p>Colabora en el seguimiento y la formación del alumnado.</p>
          </article>

          <article className="home-audience-card">
          
            <h2>Centros educativos</h2>
            <p>Coordina la comunicación y la evaluación de las prácticas.</p>
          </article>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
