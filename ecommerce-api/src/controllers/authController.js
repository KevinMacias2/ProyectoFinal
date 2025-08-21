import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

// --- Funciones Auxiliares (sin cambios) ---
const generateToken = (id, displayName, role) => {
  // Se usa 'id' como es convencional en el payload del JWT
  return jwt.sign({ id, displayName, role }, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
};

const generatePassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

const checkUserExist = async (email) => {
  const user = await User.findOne({ email });
  return user;
};

// --- Controlador de Registro (Corregido) ---
async function register(req, res, next) {
  try {
    // 1. Se captura 'role' desde el body de la petición.
    const { displayName, email, password, phone, role } = req.body;

    const userExist = await checkUserExist(email);
    if (userExist) {
      return res.status(400).json({ message: "User already exists" });
    }

    // La línea 'let role = 'guest';' se ha eliminado.
    const hashPassword = await generatePassword(password);

    const newUser = new User({
      displayName,
      email,
      hashPassword,
      // 2. Se asigna el rol del body, con 'customer' como valor por defecto si no se envía nada.
      role: role || "customer",
      phone,
    });

    await newUser.save();
    res.status(201).json({ displayName, email, phone });
  } catch (error) {
    // Se añade next(error) para un manejo de errores consistente.
    next(error);
  }
}

// --- Controlador de Login (con pequeñas mejoras) ---
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const userExist = await checkUserExist(email);

    if (!userExist) {
      // Mensaje de error corregido.
      return res
        .status(400)
        .json({ message: "User does not exist. You must sign up" });
    }

    const isMatch = await bcrypt.compare(password, userExist.hashPassword);
    if (!isMatch) {
      // Se cambia a 401 Unauthorized, que es más apropiado para credenciales inválidas.
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(
      userExist._id,
      userExist.displayName,
      userExist.role
    );
    res.status(200).json({ token });
  } catch (error) {
    next(error);
  }
}

export { register, login };
