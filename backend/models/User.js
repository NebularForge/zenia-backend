const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nom: String,
  prenom: String,
  email: { type: String, unique: true },
  motDePasse: String,
  pays: String,
  telephone: String,
  adresse: String,
  ville: String,
  codePostal: String,
  dateNaissance: String,
  sexe: String,
  age: String,
  connaissance: String,
  objectif: String
});

module.exports = mongoose.model("Utilisateurs", userSchema);

