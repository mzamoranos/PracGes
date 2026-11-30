import sequelize from "../config/database.js";
import TutorEmpresa from "../models/TutorEmpresa.js";
import TutorProfesor from "../models/TutorProfesor.js";
import { hash } from "bcrypt";

const yaTieneFormatoBcrypt = (password) =>
  /^\$2[aby]\$/.test(password || "");

async function actualizarModelo(Modelo, descripcion) {
  const tutores = await Modelo.findAll();
  let actualizados = 0;

  for (const tutor of tutores) {
    if (!tutor.dni || !tutor.password) continue;
    if (yaTieneFormatoBcrypt(tutor.password)) continue;

    tutor.password = await hash(tutor.dni.trim().toUpperCase(), 10);
    await tutor.save({ fields: ["password"] });
    actualizados++;
  }

  console.log(`${descripcion}: ${actualizados} contraseñas actualizadas.`);
}

async function actualizarPasswordsTutores() {
  try {
    await sequelize.authenticate();
    console.log("Conectado a la base de datos.");

    await actualizarModelo(TutorEmpresa, "Tutores de empresa");
    await actualizarModelo(TutorProfesor, "Tutores profesores");

    console.log("Proceso finalizado.");
  } catch (error) {
    console.error("Error al actualizar contraseñas de tutores:", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

await actualizarPasswordsTutores();