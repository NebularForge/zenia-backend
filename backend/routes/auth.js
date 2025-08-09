const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

const router = express.Router();

// Middleware de vérification du token JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ message: 'Token manquant' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token manquant' });

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.userId = decoded.id; // Stocke l'ID utilisateur dans req.userId
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Token invalide' });
  }
}

// 🔹 Inscription
router.post('/register', async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "❌ Email déjà utilisé" });
    }

    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    const newUser = new User({
      ...req.body,
      motDePasse: hashedPassword
    });

    await newUser.save();
    res.status(201).json({ message: "✅ Inscription réussie !" });

  } catch (error) {
    res.status(500).json({ message: "❌ Erreur serveur", error });
  }
});

// 🔹 Connexion
router.post('/login', async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: '❌ Email invalide' });

    const validPassword = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!validPassword) return res.status(400).json({ message: '❌ Mot de passe invalide' });

    const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: '2h' });

    res.json({ token, message: '✅ Connexion réussie' });
  } catch (error) {
    res.status(500).json({ message: '❌ Erreur serveur', error });
  }
});

// 🔹 Suppression de compte (authentifié)
router.delete('/delete-account', verifyToken, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.userId);
    res.status(200).json({ message: 'Compte supprimé avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
