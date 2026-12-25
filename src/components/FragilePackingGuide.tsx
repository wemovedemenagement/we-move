const packing = [
  ['Assiettes et plats', 'Protéger chaque pièce séparément, séparer les surfaces et caler l’ensemble dans un carton adapté au poids.', 'Éviter le contact entre les pièces et la pression sur les bords.'],
  ['Verres et tasses', 'Prévoir des séparations adaptées et protéger les pieds, anses et parties fines sans les comprimer.', 'Ne pas laisser les pièces s’entrechoquer ni poser un objet lourd dessus.'],
  ['Vases et objets décoratifs', 'Identifier les éléments saillants et choisir un contenant qui permet un calage autour de l’objet.', 'Signaler les formes irrégulières et les pièces qui nécessitent un emballage sur mesure.'],
  ['Miroirs et cadres vitrés', 'Protéger les angles et les surfaces avec un conditionnement adapté aux dimensions.', 'Éviter l’adhésif sur les surfaces fragiles et faire étudier la manutention des grands formats.'],
  ['Écrans et appareils', 'Utiliser l’emballage d’origine complet s’il est adapté et en bon état, ou faire prévoir une protection spécifique.', 'Suivre les instructions du fabricant et identifier les accessoires séparément.'],
  ['Œuvres et pièces de valeur', 'Décrire la matière, les dimensions, l’état et les particularités avant de décider du conditionnement.', 'Faire étudier la prise en charge ; ne pas assimiler une œuvre à un simple carton de vaisselle.'],
];

export function FragilePackingGuide() {
  return <div className="article-comparison fragile-packing-guide"><table>
    <caption>Objets fragiles : préparation et points de vigilance</caption>
    <thead><tr><th scope="col">Objet</th><th scope="col">Préparation et vigilance</th></tr></thead>
    <tbody>{packing.map(([object,preparation,attention])=><tr key={object}><th scope="row">{object}</th><td>{preparation}<p><strong>À vérifier : </strong>{attention}</p></td></tr>)}</tbody>
  </table></div>;
}
