const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'KHAOULA2005',
  database: 'Pharmacie'
});

db.connect(err => {
  if (err) console.error('Erreur MySQL :', err);
  else console.log('Connecté à Pharmacie');
});

module.exports = db;
