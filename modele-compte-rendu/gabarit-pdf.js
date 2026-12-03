// Gabarit HTML du compte rendu de chantier, converti en PDF par Gotenberg (Chromium).
// Personnalisez ici les couleurs (variables CSS de :root, --accent en premier), les textes fixes et la mention de bas de page.
// gabaritPdf(cr, photos) : cr = compte rendu préparé par « Préparer le compte rendu » ; photos = [{ src: 'data:image/jpeg;base64,…', legende }].
const MOIS_PDF = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
function dateLongue(iso) {
  const [a, m, j] = String(iso).slice(0, 10).split('-').map(Number);
  return j + (j === 1 ? 'er' : '') + ' ' + MOIS_PDF[m - 1] + ' ' + a;
}
function echapper(v) {
  return String(v === null || v === undefined ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function gabaritPdf(cr, photos) {
  const h = echapper;
  const e = cr.entreprise, c = cr.chantier;
  const date = dateLongue(cr.date_visite);
  const remplace = cr.version > 1;
  const majuscule = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const pied = h(e.nom) + ' · Compte rendu ' + h(cr.cr_id) + (remplace ? ' (version ' + cr.version + ')' : '');
  const coordonnees = [e.artisan, e.adresse, e.telephone, e.email].filter(Boolean).map(h).join(' · ');

  const lots = cr.avancements.length
    ? '<table class="lots">' + cr.avancements.map(a => {
        const fini = a.pourcentage === 100;
        const libelle = fini ? 'Terminé' : (a.estime && a.etat ? majuscule(a.etat) : a.pourcentage + ' %');
        return '<tr><td class="lot">' + h(a.lot) + '</td><td><div class="barre"><span class="' + (fini ? 'fini' : '') + '" style="width: ' +
          Number(a.pourcentage) + '%"></span></div></td><td class="pct">' + h(libelle) + '</td></tr>';
      }).join('') + '</table>'
    : '<p class="vide">Aucun avancement signalé lors de cette visite.</p>';

  const reserves = cr.reserves.length
    ? cr.reserves.map(r => '<div class="reserve"><span class="badge ' + (r.gravite === 'à préciser' ? 'a-preciser' : h(r.gravite)) + '">' + h(r.gravite) +
        '</span><div>' + h(r.description) + (r.lot ? ' <span class="lot">· ' + h(r.lot) + '</span>' : '') + '</div></div>').join('')
    : '<p class="vide">Aucune réserve.</p>';

  const etapes = cr.prochaines_etapes.length
    ? '<ul class="etapes">' + cr.prochaines_etapes.map(x => '<li>' + h(x.action) + (x.echeance ? ' <span class="quand">· ' + h(x.echeance) + '</span>' : '') + '</li>').join('') + '</ul>'
    : '<p class="vide">Aucune étape annoncée.</p>';

  const galerie = photos.length
    ? '<h2>Photos</h2><div class="photos">' + photos.map(p => '<figure><img src="' + p.src + '" alt="">' + (p.legende ? '<figcaption>' + h(p.legende) + '</figcaption>' : '') + '</figure>').join('') + '</div>'
    : '';

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Compte rendu ${h(cr.cr_id)} - ${h(c.nom)}</title>
<style>
  @page {
    size: A4;
    margin: 16mm 15mm 18mm 15mm;
    @bottom-left { content: "${pied.replace(/"/g, '')}"; font: 7.5pt Arial, sans-serif; color: #7b8794; }
    @bottom-right { content: "Page " counter(page) " / " counter(pages); font: 7.5pt Arial, sans-serif; color: #7b8794; }
  }
  :root { --encre: #1f2933; --gris: #616e7c; --trait: #d9dee4; --fond: #f4f6f8; --accent: #e8590c; --vert: #2f9e44; --orange: #f08c00; --rouge: #c92a2a; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font: 9.5pt/1.45 Arial, "Liberation Sans", sans-serif; color: var(--encre); margin: 0; }
  h1, h2 { margin: 0; }
  .entete { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid var(--accent); padding-bottom: 8px; }
  .entreprise { font-size: 13pt; font-weight: 700; letter-spacing: .2px; }
  .entreprise small { display: block; font-size: 8pt; font-weight: 400; color: var(--gris); margin-top: 2px; }
  .reference { text-align: right; font-size: 8pt; color: var(--gris); }
  .reference strong { display: block; font-size: 10pt; color: var(--encre); }
  .titre { margin: 14px 0 4px; font-size: 17pt; font-weight: 700; }
  .sous-titre { color: var(--gris); font-size: 10pt; margin-bottom: 12px; }
  .remplace { border: 1px solid var(--accent); color: var(--accent); background: #fff4ec; padding: 5px 9px; border-radius: 4px; font-size: 8.5pt; font-weight: 700; margin-bottom: 10px; display: inline-block; }
  .chantier { display: flex; gap: 10px; margin-bottom: 14px; }
  .bloc { flex: 1; background: var(--fond); border-radius: 6px; padding: 8px 11px; }
  .bloc .etiquette { font-size: 7pt; text-transform: uppercase; letter-spacing: .8px; color: var(--gris); margin-bottom: 2px; }
  .bloc .valeur { font-weight: 700; }
  h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: .9px; color: var(--accent); margin: 16px 0 7px; border-bottom: 1px solid var(--trait); padding-bottom: 3px; }
  table.lots { width: 100%; border-collapse: collapse; }
  table.lots td { padding: 5px 0; border-bottom: 1px solid var(--trait); vertical-align: middle; }
  table.lots td.lot { width: 32%; font-weight: 700; }
  table.lots td.pct { width: 12%; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
  .barre { height: 9px; background: #e4e8ec; border-radius: 5px; overflow: hidden; margin: 0 10px; }
  .barre span { display: block; height: 100%; background: var(--accent); border-radius: 5px; }
  .barre span.fini { background: var(--vert); }
  .reserve { display: flex; gap: 9px; align-items: flex-start; padding: 6px 0; border-bottom: 1px solid var(--trait); break-inside: avoid; }
  .badge { flex: none; font-size: 7pt; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: #fff; padding: 2px 6px; border-radius: 3px; margin-top: 1px; }
  .badge.mineure { background: var(--vert); }
  .badge.majeure { background: var(--orange); }
  .badge.bloquante { background: var(--rouge); }
  .badge.a-preciser { background: #8a96a3; }
  .reserve .lot { color: var(--gris); font-size: 8.5pt; }
  ul.etapes { margin: 0; padding-left: 16px; }
  ul.etapes li { margin: 3px 0; }
  ul.etapes .quand { color: var(--gris); }
  .vide { color: var(--gris); font-style: italic; }
  .photos { display: flex; flex-wrap: wrap; gap: 8px; }
  figure { width: calc(50% - 4px); margin: 0; break-inside: avoid; }
  figure img { width: 100%; height: 62mm; object-fit: cover; border-radius: 4px; display: block; }
  figcaption { font-size: 8pt; color: var(--gris); margin-top: 3px; }
  .mention { margin-top: 18px; font-size: 7.5pt; color: var(--gris); border-top: 1px solid var(--trait); padding-top: 6px; }
</style>
</head>
<body>
  <div class="entete">
    <div class="entreprise">${h(e.nom)}<small>${coordonnees}</small></div>
    <div class="reference"><strong>${h(cr.cr_id)}</strong>Compte rendu du ${date}</div>
  </div>
  <div class="titre">Compte rendu de visite de chantier</div>
  <div class="sous-titre">${h(c.nom)}</div>
  ${remplace ? '<div class="remplace">Version ' + cr.version + ' : annule et remplace la version précédente</div>' : ''}
  <div class="chantier">
    <div class="bloc"><div class="etiquette">Client</div><div class="valeur">${h(c.client_civilite)} ${h(c.client_nom)}</div>${c.client_societe ? '<div>' + h(c.client_societe) + '</div>' : ''}</div>
    <div class="bloc"><div class="etiquette">Adresse du chantier</div><div class="valeur">${h(c.adresse)}</div><div>${h(c.code_postal)} ${h(c.ville)}</div></div>
    <div class="bloc"><div class="etiquette">Visite</div><div class="valeur">${date}</div><div>${h(e.artisan)}</div></div>
  </div>
  <h2>Avancement par lot</h2>
  ${lots}
  <h2>Réserves</h2>
  ${reserves}
  <h2>Prochaines étapes</h2>
  ${etapes}
  ${cr.remarques ? '<h2>Remarques</h2><p>' + h(cr.remarques) + '</p>' : ''}
  ${galerie}
  <div class="mention">Compte rendu établi à partir de la note vocale de ${h(e.artisan || e.nom)} lors de la visite. Pour toute question, répondez simplement à l'e-mail qui accompagne ce document.</div>
</body>
</html>`;
}
