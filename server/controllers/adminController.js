import { hash } from 'bcrypt';
import Alumnos from '../models/Alumno.js';
import TutoresProfesores from '../models/TutorProfesor.js';
import TutoresEmpresas from '../models/TutorEmpresa.js';
import Empresa from '../models/Empresa.js';

const SALT_ROUNDS = 10;

function normalizeDni(dni) {
  return String(dni || '').trim().toUpperCase();
}
function normalizeNif(nif) {
  return String(nif || '').trim().toUpperCase();
}

function buildRequiredError(fields, body) {
  const missingFields = fields.filter((field) => !body[field]);

  if (missingFields.length) {
    return `Faltan campos obligatorios: ${missingFields.join(', ')}`;
  }

  return null;
}

function sanitizeUser(user) {
  const data = user.toJSON();
  delete data.password;
  return data;
}

async function createUser(req, res, model, requiredFields, extraFields = []) {
  try {
    const missingError = buildRequiredError(requiredFields, req.body);

    if (missingError) {
      return res.status(400).json({ message: missingError });
    }

    const password = await hash(req.body.password, SALT_ROUNDS);
    const payload = {
      dni: normalizeDni(req.body.dni),
      nombre: req.body.nombre,
      apellidos: req.body.apellidos,
      email: req.body.email,
      telefono: req.body.telefono || null,
      password,
    };

    extraFields.forEach((field) => {
  if (req.body[field] !== undefined) {
    payload[field] =
      field === 'nif'
        ? normalizeNif(req.body[field])
        : req.body[field];
  }
});

    const user = await model.create(payload);
    return res.status(201).json(sanitizeUser(user));
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Ya existe un usuario con ese DNI o email' });
    }

    console.error(error);
    return res.status(500).json({ message: 'Error al crear el usuario' });
  }
}

async function listUsers(req, res, model) {
  try {
    const users = await model.findAll({
      attributes: { exclude: ['password'] },
      order: [['apellidos', 'ASC'], ['nombre', 'ASC']],
    });

    return res.status(200).json(users);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Error al obtener usuarios' });
  }
}

function createAlumno(req, res) {
  return createUser(req, res, Alumnos, ['dni', 'nombre', 'apellidos', 'email', 'password']);
}

function createTutorProfesor(req, res) {
  return createUser(req, res, TutoresProfesores, ['dni', 'nombre', 'apellidos', 'email', 'password']);
}

function createTutorEmpresa(req, res) {
  return createUser(
    req,
    res,
    TutoresEmpresas,
    ['dni', 'nombre', 'apellidos', 'email', 'password', 'nif'],
    ['nif']
  );
}

function listAlumnos(req, res) {
  return listUsers(req, res, Alumnos);
}

function listTutoresProfesores(req, res) {
  return listUsers(req, res, TutoresProfesores);
}

function listTutoresEmpresas(req, res) {
  return listUsers(req, res, TutoresEmpresas);
}

async function listEmpresas(req, res) {
  try {
    const empresas = await Empresa.findAll({
      order: [['nombre', 'ASC']],
    });

    return res.status(200).json(empresas);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Error al obtener las empresas',
    });
  }
}

async function createEmpresa(req, res) {
  try {
    const nif = String(req.body.nif || '').trim().toUpperCase();
    const nombre = String(req.body.nombre || '').trim();
    const direccion = String(req.body.direccion || '').trim();
    const telefono = String(req.body.telefono || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();

    if (!nif || !nombre || !email) {
      return res.status(400).json({
        message: 'El NIF, el nombre y el email son obligatorios',
      });
    }

    const empresa = await Empresa.create({
      nif,
      nombre,
      direccion: direccion || null,
      telefono: telefono || null,
      email,
    });

    return res.status(201).json(empresa);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        message: 'Ya existe una empresa con ese NIF o email',
      });
    }

    console.error(error);
    return res.status(500).json({
      message: 'Error al crear la empresa',
    });
  }
}

export {
  createAlumno,
  createTutorProfesor,
  createTutorEmpresa,
  listEmpresas,
  createEmpresa,
  listAlumnos,
  listTutoresProfesores,
  listTutoresEmpresas,
};