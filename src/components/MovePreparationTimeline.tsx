import { ArrowUpRight } from 'lucide-react';
import { Link } from '../router';

const stages = [
  { title: 'Dès le lancement du projet', tasks: ['Trier les biens qui partent, sans oublier cave, balcon et garage.', 'Noter les dates de départ et de disponibilité du futur logement.', 'Établir un premier inventaire des meubles et des cartons.'], href: '/volume/', label: 'Estimer mon volume' },
  { title: 'Avant de retenir une prestation', tasks: ['Comparer les devis avec le même inventaire et les mêmes besoins.', 'Préciser qui emballe, démonte et remonte les meubles concernés.', 'Faire examiner les accès, le stationnement et les démarches à prévoir.'], href: '/blog/prix-demenagement-paris-devis/', label: 'Comparer les éléments du devis' },
  { title: 'Pendant les derniers préparatifs', tasks: ['Identifier les cartons avec leur contenu et leur pièce de destination.', 'Préparer les emballages et démontages convenus dans la prestation.', 'Garder à part les clés, les documents et les affaires de première nécessité.'], href: '/blog/proteger-objets-fragiles-demenagement/', label: 'Préparer mes objets fragiles' },
  { title: 'Au départ et à l’arrivée', tasks: ['Prévoir qui ouvre les accès et accueille l’équipe aux deux adresses.', 'Vérifier placards, cave et autres espaces annexes avant de partir.', 'Orienter les meubles et les cartons avec les repères des pièces d’arrivée.'] },
];

export function MovePreparationTimeline() {
  return <div className="move-checklist-timeline" role="group" aria-label="Checklist de préparation en quatre étapes">
    <p className="eyebrow">VOTRE PARCOURS, EN UN COUP D’ŒIL</p>
    <ol>{stages.map((stage,index)=><li key={stage.title}><span className="move-checklist-number">0{index+1}</span><h3>{stage.title}</h3><ul>{stage.tasks.map(task=><li key={task}>{task}</li>)}</ul>{stage.href && <Link className="text-link" href={stage.href}>{stage.label}<ArrowUpRight size={16}/></Link>}</li>)}</ol>
    <p className="move-checklist-note">Adaptez ces étapes à vos dates et aux prestations retenues. Les démarches de stationnement et de changement d’adresse ont leurs propres modalités : consultez les sources officielles indiquées dans les ressources du guide.</p>
  </div>;
}
