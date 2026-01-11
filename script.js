
  const API = 'http://localhost:3001';

  // 1) Ajouter un médicament
  document.getElementById('btnAddMed').onclick = async () => {
    const nom = document.getElementById('medNom').value.trim();
    const dosage = document.getElementById('medDosage').value.trim();
    const prix = document.getElementById('medPrix').value;
    const date_expiration = document.getElementById('medDate').value;
    const msg = document.getElementById('msgAddMed');

    if (!nom || !prix || !date_expiration) {
      msg.style.color = 'red';
      msg.textContent = 'Nom, prix et date sont obligatoires.';
      return;
    }

    try {
      const res = await fetch(API + '/api/medicaments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: nom + (dosage ? ' ' + dosage : ''),
          date_expiration,
          prix: Number(prix),
          stock: 0
        })
      });
      msg.style.color = res.ok ? 'green' : 'red';
      msg.textContent = res.ok ? 'Médicament ajouté.' : 'Erreur lors de l’ajout.';
    } catch (e) {
      msg.style.color = 'red';
      msg.textContent = 'Erreur de connexion au serveur.';
    }
  };

  // 2) Mettre à jour le stock (entrée/sortie avec delta)
  document.getElementById('btnUpdateStock').onclick = async () => {
    const id = document.getElementById('stockId').value;
    const delta = Number(document.getElementById('stockDelta').value);
    const msg = document.getElementById('msgStock');

    if (!id || isNaN(delta) || delta === 0) {
      msg.style.color = 'red';
      msg.textContent = 'ID et variation de stock sont obligatoires.';
      return;
    }

    try {
      const res = await fetch(API + '/api/medicaments/stock-delta', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_medicament: Number(id), delta })
      });
      msg.style.color = res.ok ? 'green' : 'red';
      msg.textContent = res.ok ? 'Stock mis à jour.' : 'Erreur de mise à jour.';
    } catch (e) {
      msg.style.color = 'red';
      msg.textContent = 'Erreur de connexion au serveur.';
    }
  };

  // 3) Stock faible
  document.getElementById('btnLowStock').onclick = async () => {
    const seuil = document.getElementById('seuilStock').value || 5;
    const ul = document.getElementById('listeLowStock');
    ul.innerHTML = '';

    try {
      const res = await fetch(API + '/api/medicaments/low-stock?seuil=' + seuil);
      const data = await res.json();
      data.forEach(m => {
        const li = document.createElement('li');
        li.textContent = `${m.nom} - stock : ${m.stock}`;
        ul.appendChild(li);
      });
    } catch (e) {
      const li = document.createElement('li');
      li.textContent = 'Erreur de chargement.';
      ul.appendChild(li);
    }
  };

  // 4) Expirés / bientôt expirés
  async function loadExpire(url) {
    const ul = document.getElementById('listeExpire');
    ul.innerHTML = '';
    try {
      const res = await fetch(API + url);
      const data = await res.json();
      data.forEach(m => {
        const li = document.createElement('li');
        li.textContent = `${m.nom} - expire le ${m.date_expiration}`;
        ul.appendChild(li);
      });
    } catch (e) {
      const li = document.createElement('li');
      li.textContent = 'Erreur de chargement.';
      ul.appendChild(li);
    }
  }

  document.getElementById('btnExpired').onclick = () =>
    loadExpire('/api/medicaments/expired');

  document.getElementById('btnExpiring').onclick = () =>
    loadExpire('/api/medicaments/expiring');

  // 5) Modifier mot de passe employé
  document.getElementById('btnChangePwd').onclick = async () => {
    const id = document.getElementById('empId').value;
    const pwd = document.getElementById('empPwd').value;
    const msg = document.getElementById('msgPwd');

    if (!id || !pwd) {
      msg.style.color = 'red';
      msg.textContent = 'ID et mot de passe sont obligatoires.';
      return;
    }

    try {
      const res = await fetch(API + '/api/employes/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_employe: Number(id), motDePasse: pwd })
      });
      msg.style.color = res.ok ? 'green' : 'red';
      msg.textContent = res.ok ? 'Mot de passe mis à jour.' : 'Erreur.';
    } catch (e) {
      msg.style.color = 'red';
      msg.textContent = 'Erreur de connexion au serveur.';
    }
  };

  // 6) Supprimer médicaments expirés
  document.getElementById('btnDelExpired').onclick = async () => {
    const msg = document.getElementById('msgDel');
    if (!confirm('Confirmer la suppression de tous les médicaments expirés ?')) return;

    try {
      const res = await fetch(API + '/api/medicaments/expired', {
        method: 'DELETE'
      });
      msg.style.color = res.ok ? 'green' : 'red';
      msg.textContent = res.ok ? 'Médicaments expirés supprimés.' : 'Erreur de suppression.';
    } catch (e) {
      msg.style.color = 'red';
      msg.textContent = 'Erreur de connexion au serveur.';
    }
  };

