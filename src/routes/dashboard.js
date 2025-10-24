const express = require('express');
const router = express.Router();
const { authenticateToken: verificarToken } = require('./auth');

router.get('/', verificarToken, async (req, res) => {
  res.json({
    message: `Bienvenido al dashboard, ${req.user.name}`,
    name: req.user.name
  });
});

module.exports = router;