const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
    return regd_users.some(user => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
    return regd_users.some(user => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  //Write your code here
      const username = req.body.username;
    const password = req.body.password;

    // Validar que se proporcionen ambos campos
    if (!username || !password) {
        return res.status(400).json({ message: "Se requieren nombre de usuario y contraseña" });
    }

    // Verificar si las credenciales son correctas
    if (authenticatedUser(username, password)) {
        // Generar un JWT con una expiración de 1 hora
        const accessToken = jwt.sign({ data: password }, 'access', { expiresIn: 60 * 60 });

        // Guardar el token y el username en la sesión
        req.session.authorization = {
            accessToken,
            username
        };

        return res.status(200).json({ message: "Inicio de sesión exitoso", token: accessToken });
    } else {
        return res.status(401).json({ message: "Credenciales inválidas. Verifique su nombre de usuario y contraseña." });
    }
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  //Write your code here
      const isbn = req.params.isbn;
    const review = req.query.review || req.body.review; // Se acepta tanto query como body
    const username = req.session.authorization.username; // Usuario extraído de la sesión

    // Validar que se haya proporcionado una reseña
    if (!review) {
        return res.status(400).json({ message: "Debe proporcionar el texto de la reseña" });
    }

    // Verificar que el libro exista
    if (!books[isbn]) {
        return res.status(404).json({ message: "Libro no encontrado para el ISBN proporcionado" });
    }

    // Si el libro no tiene un objeto de reseñas, se inicializa
    if (!books[isbn].reviews) {
        books[isbn].reviews = {};
    }

    // Lógica para agregar o modificar la reseña
    if (books[isbn].reviews[username]) {
        // Si el usuario ya tiene una reseña, se modifica
        books[isbn].reviews[username] = review;
        return res.status(200).json({ message: `Reseña de ${username} actualizada a '${review}'` });
    } else {
        // Si es la primera reseña del usuario, se agrega
        books[isbn].reviews[username] = review;
        return res.status(201).json({ message: `Reseña agregada por ${username}` });
    }
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    const username = req.session.authorization.username;

    // Verificar que el libro exista y tenga reseñas
    if (!books[isbn] || !books[isbn].reviews) {
        return res.status(404).json({ message: "Libro o reseñas no encontradas" });
    }

    // Verificar si el usuario tiene una reseña para ese ISBN
    if (books[isbn].reviews[username]) {
        // Eliminar solo la reseña del usuario actual
        delete books[isbn].reviews[username];
        return res.status(200).json({ message: `Reseña eliminada por ${username}` });
    } else {
        return res.status(404).json({ message: "No se encontró una reseña suya para este libro" });
    }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = regd_users;
