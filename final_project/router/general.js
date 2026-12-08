const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const axios = require('axios');


public_users.post("/register", (req,res) => {
  //Write your code here
      const username = req.body.username;
    const password = req.body.password;

    // Validación: ambos campos son obligatorios
    if (!username || !password) {
        return res.status(400).json({ 
            message: "Se requieren nombre de usuario y contraseña" 
        });
    }

    // Verificar si el usuario ya existe
    const userExists = users.some(user => user.username === username);
    if (userExists) {
        return res.status(409).json({ 
            message: "El nombre de usuario ya está registrado" 
        });
    }

    // Registrar el nuevo usuario
    users.push({ username: username, password: password });
    res.status(201).json({ 
        message: "Usuario registrado exitosamente" 
    });
});

// Get the book list available in the shop
public_users.get('/', async function (req, res) {
    try {
        const response = await axios.get('http://localhost:5000/books');
        res.status(200).json(response.data);
    } catch (error) {
        console.error('Error al obtener la lista de libros:', error.message);
        res.status(500).json({ message: 'Error interno al obtener los libros' });
    }
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
    const isbn = req.params.isbn;

    try {
        const response = await axios.get('http://localhost:5000/books');
        const book = response.data[isbn];

        if (book) {
            res.status(200).json(book);
        } else {
            res.status(404).json({ message: `Libro con ISBN ${isbn} no encontrado` });
        }
    } catch (error) {
        console.error('Error al obtener el libro por ISBN:', error.message);
        res.status(500).json({ message: 'Error interno al obtener el libro' });
    }
});
  
// Get book details based on author
public_users.get('/author/:author', async function (req, res) {
    const author = req.params.author;

    try {
        const response = await axios.get('http://localhost:5000/books');
        const allBooks = response.data;
        const booksByAuthor = [];

        // Se itera sobre las claves (ISBNs) del objeto de libros
        for (let isbn in allBooks) {
            if (allBooks[isbn].author === author) {
                booksByAuthor.push(allBooks[isbn]);
            }
        }

        if (booksByAuthor.length > 0) {
            res.status(200).json(booksByAuthor);
        } else {
            res.status(404).json({ message: `No se encontraron libros para el autor ${author}` });
        }
    } catch (error) {
        console.error('Error al buscar libros por autor:', error.message);
        res.status(500).json({ message: 'Error interno al buscar por autor' });
    }
});

// Get all books based on title
public_users.get('/title/:title', async function (req, res) {
    const title = req.params.title;

    try {
        const response = await axios.get('http://localhost:5000/books');
        const allBooks = response.data;
        const booksByTitle = [];

        for (let isbn in allBooks) {
            if (allBooks[isbn].title === title) {
                booksByTitle.push(allBooks[isbn]);
            }
        }

        if (booksByTitle.length > 0) {
            res.status(200).json(booksByTitle);
        } else {
            res.status(404).json({ message: `No se encontraron libros con el título ${title}` });
        }
    } catch (error) {
        console.error('Error al buscar libros por título:', error.message);
        res.status(500).json({ message: 'Error interno al buscar por título' });
    }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here
      const isbn = req.params.isbn;
    const book = books[isbn];

    if (book && book.reviews) {
        res.send(JSON.stringify(book.reviews, null, 4));
    } else if (book) {
        res.status(404).json({ message: "El libro no tiene reseñas registradas" });
    } else {
        res.status(404).json({ message: "Libro no encontrado para el ISBN proporcionado" });
    }
});

// Ruta auxiliar que devuelve todos los libros (evita recursión)
public_users.get('/books', function (req, res) {
    res.json(books);
});

module.exports.general = public_users;
