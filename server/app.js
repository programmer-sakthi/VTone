// Import the express module
const express = require('express');

// Create an instance of an Express application
const app = express();

//  route
app.get('/', (req, res) => {
    res.send('Hello, World!');
});

// Export the app instance
module.exports = app;
