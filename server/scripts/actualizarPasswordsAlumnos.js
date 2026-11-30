import sequelize from "../config/database.js";
import Alumnos from "../models/Alumno.js";
import { hash } from "bcrypt";

async function actualizarPasswordsAlumno() {
  try {
    await sequelize.authenticate();
    console.log("Conectado a la base de datos.");

    const alumnos = await Alumnos.findAll();
    let actualizados = 0;

    for (const alumno of alumnos) {
      if (!alumno.dni || !alumno.password) continue;

      // No volver a cifrar una contraseña que ya tenga formato bcrypt.
      if (/^\$2[aby]\$/.test(alumno.password)) continue;

      alumno.password = await hash(
        alumno.dni.trim().toUpperCase(),
        10
      );

      await alumno.save({ fields: ["password"] });
      actualizados++;
    }

    console.log(`Contraseñas actualizadas: ${actualizados}`);
  } catch (error) {
    console.error("Error al actualizar contraseñas:", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

await actualizarPasswordsAlumno();