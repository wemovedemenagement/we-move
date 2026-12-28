const comparisonPoints = [
  ['Lieu de stockage et accès', 'Quelle est l’adresse effective du dépôt ? Comment accéder à mes affaires : rendez-vous, horaires, retrait partiel et frais éventuels ?'],
  ['Volume et unité de facturation', 'La proposition porte-t-elle sur un volume en m³, une surface ou un contenant ? Quelle place est prévue pour mon inventaire emballé ?'],
  ['Période et montant du stockage', 'Quelle période est facturée ? Le total est-il TTC et quelles prestations ou options doivent être ajoutées ?'],
  ['Transport et manutention', 'L’enlèvement, les protections, l’entrée en stockage et la livraison finale sont-ils compris ou chiffrés séparément ?'],
  ['Conservation et couverture', 'Quelles conditions de conservation sont annoncées ? Quels biens sont admis, quelles protections sont attendues et quelle couverture est prévue dans les documents proposés ?'],
  ['Prolongation et restitution', 'Comment prolonger la durée ou programmer la sortie ? Quels délais, formalités et frais sont prévus pour une restitution complète ou partielle ?'],
];

export function StorageComparisonGuide() {
  return <div className="article-comparison storage-comparison-guide"><table>
    <caption>Comparer un garde-meubles : 6 points à faire préciser</caption>
    <thead><tr><th scope="col">Point à comparer</th><th scope="col">Questions à poser avant de choisir</th></tr></thead>
    <tbody>{comparisonPoints.map(([label,question])=><tr key={label}><th scope="row">{label}</th><td>{question}</td></tr>)}</tbody>
  </table></div>;
}
