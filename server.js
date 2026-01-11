const express = require('express');
const cors = require('cors');
const db = require('./db');


// add med
const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/medicaments', (req, res) => {
  const { nom, date_expiration, prix, stock } = req.body;
  const sql = 'INSERT INTO Medicament (nom, date_expiration, prix, stock) VALUES (?, ?, ?, ?)';
  db.query(sql, [nom, date_expiration, prix, stock || 0], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ id_medicament: result.insertId });
  });
});
// stock
app.put('/api/medicaments/stock-delta', (req, res) => {
  const { id_medicament, delta } = req.body;
  const sql = 'UPDATE Medicament SET stock = stock + ? WHERE id_medicament = ?';
  db.query(sql, [delta, id_medicament], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ affectedRows: result.affectedRows });
  });
});
// stock faible
app.get('/api/medicaments/low-stock', (req, res) => {
  const seuil = Number(req.query.seuil) || 5;
  const sql = 'SELECT nom, stock FROM Medicament WHERE stock <= ?';
  db.query(sql, [seuil], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});
//med expiré
app.get('/api/medicaments/expired', (req, res) => {
  const sql = 'SELECT nom, date_expiration FROM Medicament WHERE date_expiration < CURDATE()';
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});
//med expire apres 1 mois
app.get('/api/medicaments/expiring', (req, res) => {
  const sql = `
    SELECT nom, date_expiration
    FROM Medicament
    WHERE date_expiration >= CURDATE()
      AND date_expiration < DATE_ADD(CURDATE(), INTERVAL 1 MONTH)
  `;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});
//supprimer les med expire 
app.delete('/api/medicaments/expired', (req, res) => {
  const sql = 'DELETE FROM Medicament WHERE date_expiration < CURDATE()';
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ deleted: result.affectedRows });
  });
});
//modifier mot de passe
app.put('/api/employes/password', (req, res) => {
  const { id_employe, motDePasse } = req.body;
  const sql = 'UPDATE Employe SET motDePasse = ? WHERE id_employe = ?';
  db.query(sql, [motDePasse, id_employe], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ affectedRows: result.affectedRows });
  });
});
app.listen(3001, () => {
  console.log('API Pharmacie sur http://localhost:3001');
});
app.post('/api/login-employe', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.json({ success: false, message: 'Champs manquants.' });
  }

  // ici username = nom de l'employé
  const sql = 'SELECT * FROM Employe WHERE nom = ? AND motDePasse = ? LIMIT 1';

  db.query(sql, [username, password], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: 'Erreur serveur.' });
    }
    if (rows.length === 0) {
      return res.json({ success: false, message: 'Identifiants incorrects.' });
    }
    // Login OK
    res.json({ success: true });
  });
});
// page commande
app.post('/api/commande-rapide', (req, res) => {
  console.log('>>> POST /api/commande-rapide');
  const { id_medicament, quantite } = req.body;
  console.log('BODY :', req.body);

  if (!id_medicament) {
    return res.status(400).json({ success: false, message: 'Médicament manquant.' });
  }
  const qte = quantite || 1;

  const sqlPrix = 'SELECT prix FROM Medicament WHERE id_medicament = ?';
  db.query(sqlPrix, [id_medicament], (err, rows) => {
    if (err) {
      console.error('ERREUR SQL PRIX :', err);   // <---
      return res.status(500).json({ success: false });
    }
    if (rows.length === 0) {
      return res.json({ success: false, message: 'Médicament introuvable.' });
    }

    const prix = rows[0].prix;
    const montant_total = qte * prix;

    const sqlClient = 'INSERT INTO Client (nom, prenom, tel, adresse) VALUES (?, ?, ?, ?)';
    db.query(sqlClient, ['Client', 'Anonyme', '', ''], (err2, resClient) => {
      if (err2) {
        console.error('ERREUR SQL CLIENT :', err2);   // <---
        return res.status(500).json({ success: false });
      }

      const id_client = resClient.insertId;
      const id_employe = 1;
      const sqlVente = 'INSERT INTO Vente (date_vente, id_client, id_employe, montant_total) VALUES (CURDATE(), ?, ?, ?)';
      db.query(sqlVente, [id_client, id_employe, montant_total], (err3, resVente) => {
        if (err3) {
          console.error('ERREUR SQL VENTE :', err3);  // <---
          return res.status(500).json({ success: false });
        }

        const id_vente = resVente.insertId;
        const sqlDetail = 'INSERT INTO Detail_Vente (id_vente, id_medicament, quantite, prix_vente) VALUES (?, ?, ?, ?)';
        db.query(sqlDetail, [id_vente, id_medicament, qte, prix], (err4) => {
          if (err4) {
            console.error('ERREUR SQL DETAIL_VENTE :', err4);  // <---
            return res.status(500).json({ success: false });
          }

          res.json({ success: true, id_vente });
        });
      });
    });
  });
});
