import sequelize from "../config/database.js";
import Administradores from "../models/Administrador.js";
import { hash } from "bcrypt";

async function actualizarPasswordsAdmin() {
  try {
    await sequelize.authenticate();
    console.log("Conectado a la base de datos.");

    const administradores = await Administradores.findAll();
    let actualizados = 0;

    for (const administrador of administradores) {
      const passwordActual = administrador.password;

      if (!passwordActual) continue;

      // Evita volver a cifrar contraseñas que ya usan bcrypt.
      if (/^\$2[aby]\$/.test(passwordActual)) continue;

      administrador.password = await hash(passwordActual, 10);
      await administrador.save({ fields: ["password"] });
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

await actualizarPasswordsAdmin();