process.on('uncaughtException', function(err) {
  console.error('Erreur non capturée :', err);
});
process.on('unhandledRejection', function(err) {
  console.error('Rejet non géré :', err);
});


const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
 // s assurer que User.js est dans le même dossier

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET = "ton_super_secret"; // à sécuriser en prod

// Middleware
app.use(cors());
app.use(express.json());

// connexion MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/zenia_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ Connecté à MongoDB"))
  .catch(err => console.error("❌ Erreur  MongoDB:", err));

//  Inscription
app.post('/api/register', async (req, res) => {
  try {
    const { email, motDePasse, ...autresInfos } = req.body;

    const hashedPassword = await bcrypt.hash(motDePasse, 10);

    const user = new User({
      email,
      motDePasse: hashedPassword,
      ...autresInfos
    });

    await user.save();
    res.status(201).json({ message: 'Utilisateur enregistré avec succès' });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'Email déjà utilisé' });
    } else {
      res.status(500).json({ message: 'Erreur serveur', error });
    }
  }
});

// Code Connexion
app.post('/api/login', async (req, res) => {
  try {
    const { email, motDePasse } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Email invalide' });

    const validPassword = await bcrypt.compare(motDePasse, user.motDePasse);
    if (!validPassword) return res.status(400).json({ message: 'Mot de passe invalide' });

    const token = jwt.sign({ id: user._id }, SECRET, { expiresIn: '2h' });
    res.json({ token, message: 'Connexion réussie' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error });
  }
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`🚀 Serveur en cours sur http://localhost:${PORT}`);
});