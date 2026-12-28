const accessPoints = [
  ['Étages et ascenseur', 'Étage depuis la rue, demi-paliers et ascenseur utilisable ou non pour le mobilier ; dimensions utiles de la cabine si elles sont connues.'],
  ['Escaliers et paliers', 'Vues d’ensemble des volées, virages et paliers ; largeurs accessibles à relever sans déplacer les meubles.'],
  ['Portes et passages', 'Entrée de l’immeuble, porte du logement et passages intérieurs contraignants ; dimensions connues des ouvertures.'],
  ['Rue et bâtiment', 'Emplacement envisagé pour le véhicule, distance jusqu’à l’entrée, cour ou second bâtiment ; démarches de stationnement à clarifier.'],
  ['Mobilier particulier', 'Dimensions des canapés, armoires et appareils ; éléments démontables, fragiles ou lourds à signaler avant l’étude.'],
  ['Accès le jour prévu', 'Disponibilité des clés, personne présente sur place et modalités d’accès à confirmer avec le gestionnaire de chaque immeuble.'],
];

export function StairsAccessBrief() {
  return <div className="article-comparison stairs-access-brief"><table>
    <caption>Fiche des accès : 6 points pour les deux logements</caption>
    <thead><tr><th scope="col">Repère</th><th scope="col">À communiquer pour chaque logement</th></tr></thead>
    <tbody>{accessPoints.map(([label,detail])=><tr key={label}><th scope="row">{label}</th><td>{detail}</td></tr>)}</tbody>
  </table></div>;
}
