import CrmBookingReview,{CrmBookingOverview} from './CrmBookingReview';
import CrmMissionDepartureCheck from './CrmMissionDepartureCheck';
import CrmDocumentReminder from './CrmDocumentReminder';
import {documentChecklistIssues} from '../../shared/documentChecklist.mjs';
import CrmDocumentChecklist from './CrmDocumentChecklist';
import CrmMissionAgreement from './CrmMissionAgreement';
import CrmMissionResources from './CrmMissionResources';
import {missionSelectionReview,missionCapacity} from '../../shared/missionResources.mjs';
import CrmVisitPhotos from './CrmVisitPhotos';
import CrmVisitReport from './CrmVisitReport';
import CrmMissionFieldSheet from './CrmMissionFieldSheet';
import CrmMoveClosure from './CrmMoveClosure';
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  X,
  CalendarDays,
  MapPin,
  Phone,
  Box,
  ClipboardCheck,
  Download,
  ArrowRight,
} from "lucide-react";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import {
  fetchPlanning,
  fetchCrmDossier,
  saveCrmBooking,
  downloadCrmPdf,
  type PlanningData,
  type CrmDossier,
  type MoveOperations,
  type CrmPdfType,
} from "../services/crmService";
import type { QuoteLead } from "../types/crm";
import {
  emptyMoveOperations,
  parkingStates,
} from "../../shared/moveOperations.mjs";
import { movePreparationDetails } from "../../shared/movePreparation.mjs";
import './crmMissionPreparationLinks.css';
import { requestCity } from "../../shared/requestCity.mjs";

export default function CrmBookingEditor({
  lead,
  onClose,
  onSaved,
  canEdit,
  onQuote,
  onEdit,
  onVisit,
  initialSection,
  onInvoice,
}: {
  onInvoice?:()=>void;
  initialSection?:'documents'|'team'|'preparation'|'closure'|'slot';
  canEdit:boolean;
  onQuote:()=>void;
  onEdit:()=>void;
  onVisit:()=>void;
  lead: QuoteLead;
  onClose: () => void;
  onSaved: (lead: QuoteLead) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    lock = useRef(false),
    alive = useRef(true);
  const sectionOpened=useRef(false);
  const [reviewing,setReviewing]=useState(false);
  const [view,setView]=useState<'organisation'|'terrain'>('organisation');
  const [data, setData] = useState<PlanningData | null>(null),
    [dossier, setDossier] = useState<CrmDossier | null>(null);
  const [start, setStart] = useState(lead.scheduledTime || ""),
    [end, setEnd] = useState(""),
    [ids, setIds] = useState<string[]>([]);
  const [operations, setOperations] = useState<MoveOperations>(
    () => emptyMoveOperations() as MoveOperations,
  );
  const [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(""),
    [documentError, setDocumentError] = useState(""),
    [dirty, setDirty] = useState(false),
    [success, setSuccess] = useState("");
  const [closureDirty,setClosureDirty]=useState(false);
  const [reminderDirty,setReminderDirty]=useState(false),[reminderBusy,setReminderBusy]=useState(false);
  const [resourcesStale,setResourcesStale]=useState(false);
  const [documentDirty,setDocumentDirty]=useState(false),[documentBusy,setDocumentBusy]=useState(false);
  const [agreementDirty,setAgreementDirty]=useState(false),[agreementBusy,setAgreementBusy]=useState(false);
  useUnsavedChanges(dirty || closureDirty || agreementDirty || documentDirty || reminderDirty || busy || agreementBusy || documentBusy || reminderBusy);
  const booking = data?.bookings.find((b) => b.leadId === lead.id);
  const close = () => {
    if (
      !busy && !agreementBusy && !documentBusy && !reminderBusy &&
      (!(dirty || closureDirty || agreementDirty || documentDirty || reminderDirty) ||
        window.confirm("Fermer sans enregistrer la fiche déménagement ?"))
    )
      onClose();
  };
  const load = async () => {
    setReviewing(false);
    setLoading(true);
    const [planning, documents] = await Promise.allSettled([
      fetchPlanning(),
      fetchCrmDossier(lead.id),
    ]);
    if (!alive.current) return;
    if (planning.status === "fulfilled") {
      const b = planning.value.bookings.find((b) => b.leadId === lead.id);
      setData(planning.value);
      setStart(b && !b.cancelled ? b.start : lead.scheduledTime || "");
      setEnd(b && !b.cancelled ? b.end : "");
      setIds(b && !b.cancelled ? b.resourceIds : []);
      setOperations({
        ...emptyMoveOperations(),
        ...b?.operations,
      } as MoveOperations);
      setDirty(false);
      setError("");
      setResourcesStale(false);
      setSuccess("");
    } else {
      setResourcesStale(true);
      setError(
        planning.reason instanceof Error
          ? planning.reason.message
          : "Chargement de la mission impossible.",
      );
    }
    if (documents.status === "fulfilled") {
      setDossier(documents.value);
      setDocumentDirty(false);setAgreementDirty(false);setReminderDirty(false);
      onSaved(documents.value.lead);
      setDocumentError("");
    } else {
      setDossier(null);
      setDocumentError(
        "Le devis et ses documents sont temporairement indisponibles. La réservation reste accessible.",
      );
    }
    setLoading(false);
  };
  useEffect(() => {
    alive.current = true;
    dialog.current?.showModal();
    void load();
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(()=>{
    if(!initialSection||loading||sectionOpened.current||initialSection==='documents'&&!dossier)return;
    const frame=window.requestAnimationFrame(()=>{const section=dialog.current?.querySelector<HTMLElement>('#mission-'+initialSection);if(section){if(initialSection==='closure'){const panel=section.querySelector('details');if(panel)panel.open=true;}section.scrollIntoView({block:'start'});section.focus({preventScroll:true});sectionOpened.current=true;}});
    return ()=>window.cancelAnimationFrame(frame);
  },[initialSection,loading,dossier]);
  const selectionReview=missionSelectionReview(data?.registry.resources||[],data?.bookings||[],start,end,lead.id,ids,resourcesStale);
  const resourceAvailability=selectionReview.availability;
  const preparationChecks: {label:string;target:string}[] = data
    ? movePreparationDetails(
        lead,
        { resourceIds: ids, start, end, cancelled: false, operations },
        data.registry,
      )
    : [];
  const issues = preparationChecks.map(issue=>issue.label);
  const selectedUnavailable = selectionReview.issues.length>0;
  const selectedResources=(data?.registry.resources||[]).filter(resource=>ids.includes(resource.id));
  const capacity=missionCapacity(dossier?.lead||lead,data?.registry.resources||[],ids);
  const capacityWarning=capacity.state==='short'?'La capacité volumique renseignée est inférieure au volume du dossier. Vérifiez le véhicule complémentaire ou les rotations avant le départ.':capacity.state==='unknown'?'Certaines capacités de véhicule restent à renseigner.':capacity.state==='no_volume'?'Le volume du dossier reste à préciser pour comparer les moyens.':'';
  const canReserve=canEdit&&!busy&&!loading&&!agreementBusy&&!agreementDirty&&!documentBusy&&!documentDirty&&!reminderBusy&&!reminderDirty&&!closureDirty&&!booking?.closure&&!!data&&resourceAvailability.valid&&!resourcesStale&&selectedResources.some(resource=>resource.kind==='vehicle')&&!selectedUnavailable&&lead.status==='confirme';
  const requestReview=()=>{if(!canReserve)return;setReviewing(true);window.requestAnimationFrame(()=>jump('mission-booking-review'));};
  const fields = (dossier?.acceptance?.quote || dossier?.quote)?.document?.fields || {};
  const leave=(action:()=>void)=>{if(!busy&&!agreementBusy&&!documentBusy&&!reminderBusy&&(!(dirty||closureDirty||agreementDirty||documentDirty||reminderDirty)||window.confirm("Quitter sans enregistrer les modifications ?")))action();};
  const jump=(id:string)=>{const section=dialog.current?.querySelector<HTMLElement>("#"+id);if(id==='mission-closure'){const panel=section?.querySelector('details');if(panel)panel.open=true;}section?.scrollIntoView({block:"start",behavior:"smooth"});section?.focus({preventScroll:true});};
  const refreshResources=async()=>{
    if(lock.current||busy||loading)return;
    lock.current=true;setBusy(true);setReviewing(false);
    try{
      const fresh=await fetchPlanning();
      if(!alive.current)return;
      // Refresh other reservations and the registry, but keep the revision of
      // this mission that the user originally loaded. Never silently rebase a
      // concurrent modification or replace the user's selection and dates.
      setData(current=>current?{...fresh,bookings:[...fresh.bookings.filter(b=>b.leadId!==lead.id),...current.bookings.filter(b=>b.leadId===lead.id)]}:current);
      setResourcesStale(false);setError('');
    }catch{if(alive.current){setResourcesStale(true);setError('Disponibilités non actualisées. Vos dates et affectations sont conservées.');}}
    finally{if(alive.current)setBusy(false);lock.current=false;}
  };
  const changeOperation = <K extends keyof MoveOperations>(
    key: K,
    value: MoveOperations[K],
  ) => setOperations((current) => ({ ...current, [key]: value }));
  const save = async (cancel = false) => {
    if(!cancel&&(!reviewing||!canReserve))return;
    if (!canEdit || !data || lock.current || loading || agreementBusy || agreementDirty || documentDirty || documentBusy || reminderDirty || reminderBusy) return;
    if (
      cancel &&
      !window.confirm(
        "Annuler cette réservation et libérer ses ressources ? Les dernières consignes enregistrées seront conservées. Les modifications non enregistrées seront abandonnées.",
      )
    )
      return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await saveCrmBooking(
        lead.id,
        cancel
          ? { revision: booking?.revision || 0, cancel: true }
          : {
              revision: booking?.revision || 0,
              start,
              end,
              resourceIds: ids,
              operations,
            },
      );
      setDirty(false);setReviewing(false);
      setSuccess(
        cancel
          ? "Réservation annulée. Consignes conservées."
          : "Fiche déménagement enregistrée.",
      );
      setData({
        ...data,
        bookings: [
          ...data.bookings.filter((b) => b.leadId !== lead.id),
          result.booking,
        ],
      });
      setOperations({
        ...emptyMoveOperations(),
        ...result.booking.operations,
      } as MoveOperations);
      if (cancel) {
        setStart("");
        setEnd("");
        setIds([]);
      }
      setDossier(current=>current?{...current,lead:result.lead}:null);
      onSaved(result.lead);
    } catch (e) {
      setResourcesStale(true);setReviewing(false);
      setError(e instanceof Error ? e.message : "Enregistrement impossible.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const download = async (type: CrmPdfType) => {
    if (!dossier?.quote || downloading) return;
    setDownloading(true);
    setDocumentError("");
    try {
      await downloadCrmPdf(dossier.quote.id, type, dossier.acceptance?.quoteRevision);
    } catch (e) {
      setDocumentError(
        e instanceof Error ? e.message : "Document indisponible.",
      );
    } finally {
      setDownloading(false);
    }
  };
  return (
    <dialog
      ref={dialog}
      className="crm-request-dialog request-edit-dialog crm-mission-dialog"
      aria-labelledby="booking-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header className="mission-header">
        <div>
          <span className="crm-eyebrow">FICHE DÉMÉNAGEMENT</span>
          <h2 id="booking-title">{lead.fullName}</h2>
          <p>Du devis accepté au départ, sans ressaisie.</p>
        </div>
        <button
          type="button"
          aria-label="Fermer la mission"
          disabled={busy||agreementBusy||documentBusy||reminderBusy}
          onClick={close}
        >
          <X size={21} />
        </button>
      </header>
      {view==='organisation'&&<div className="mission-overview">
        <div>
          <strong>{requestCity(lead.departureAddress)}</strong>
          <ArrowRight size={18} />
          <strong>{requestCity(lead.arrivalAddress)}</strong>
        </div>
        <p>
          <span>
            <Box size={15} />
            {lead.volume ? `${lead.volume} m³` : "Volume à préciser"}
          </span>
          {lead.phone && (
            <a href={"tel:" + lead.phone}>
              <Phone size={15} />
              {lead.phone}
            </a>
          )}
          {fields.formula && <span>{fields.formula}</span>}
        </p>
      </div>}
      <nav className="mission-mode-switch" aria-label="Vue de la mission"><button type="button" aria-pressed={view==='organisation'} onClick={()=>setView('organisation')}><CalendarDays size={16}/>Organisation</button><button type="button" aria-pressed={view==='terrain'} onClick={()=>setView('terrain')}><MapPin size={16}/>Terrain</button></nav>
      {view==='terrain'&&(loading?<p role="status">Chargement de la fiche terrain…</p>:dossier&&data?<CrmMissionFieldSheet dossier={dossier} booking={booking||null} registry={data.registry} planning={data} onReview={target=>leave(target==='visit'?onVisit:onEdit)} onRefresh={()=>void load()} refreshDisabled={busy||agreementBusy||documentBusy||reminderBusy||loading} stale={resourcesStale} dirty={dirty||closureDirty||agreementDirty||documentDirty||reminderDirty} onOrganise={id=>{setView('organisation');window.requestAnimationFrame(()=>jump(id));}}/>:<p role="alert">Fiche terrain indisponible. Revenez à l’organisation pour vérifier le chargement du dossier et du planning.</p>)}
      <div hidden={view==='terrain'}>
      {loading && (
        <p role="status" className="mission-hint">
          Chargement de la mission…
        </p>
      )}
      {!loading&&data&&<CrmBookingOverview start={start} end={end} resources={selectedResources} valid={resourceAvailability.valid} dirty={dirty} reserved={!!booking&&!booking.cancelled} disabled={busy||agreementBusy||documentBusy||reminderBusy} onJump={jump}/>}
      {!loading&&data&&booking&&!booking.cancelled&&!booking.closure&&<section id="mission-departure" tabIndex={-1}>{dossier?<CrmMissionDepartureCheck initiallyOpen dossier={dossier} booking={booking} planning={data} stale={resourcesStale} dirty={dirty||closureDirty||agreementDirty||documentDirty||reminderDirty} refreshDisabled={busy||agreementBusy||documentBusy||reminderBusy||loading} onRefresh={()=>void load()} onCorrect={target=>{if(target==='details'||target==='visit')leave(target==='visit'?onVisit:onEdit);else jump('mission-'+target);}}/>:<p role="alert" className="mission-warning">Contrôle avant départ indisponible : le dossier et son devis doivent être relus.</p>}</section>}
      {!loading && data && (!booking||booking.cancelled||dirty) && (
        <details className="mission-preparation" open={issues.length>0||undefined}>
          <summary>
            <ClipboardCheck size={18} />
            {issues.length
              ? `${issues.length} point${issues.length>1?'s':''} à vérifier`
              : "Points de préparation renseignés"}
            <span>{dirty ? "Saisie non enregistrée" : "Voir le détail"}</span>
          </summary>
          <ul>
            {issues.length ? (
              preparationChecks.map((issue) => <li key={issue.label}><button type="button" className="mission-preparation-link" disabled={busy||agreementBusy||documentBusy||reminderBusy||(['summary','documents'].includes(issue.target)&&!dossier)} onClick={()=>{if(issue.target==='details')leave(onEdit);else jump(issue.target==='summary'?'mission-agreement':issue.target==='move'?'mission-slot':'mission-'+issue.target);}}>{issue.label}<ArrowRight size={15} aria-hidden="true"/></button></li>)
            ) : (
              <li>
                Vérifiez les consignes et les moyens avec l’équipe avant le
                départ.
              </li>
            )}
          </ul>
        </details>
      )}
      {!loading&&dossier&&<><nav className="mission-guide" aria-label="Préparer le déménagement">{[["mission-agreement", "Accord client",!!dossier.acceptance],["mission-slot","Créneau",!!booking&&!booking.cancelled],["mission-team","Équipe",!!booking&&!booking.cancelled&&booking.resources.some(r=>r.kind==="person")],["mission-preparation","Préparation",!!booking&&!issues.length],["mission-documents","Pièces client",documentChecklistIssues(lead).length===0]].map(([id,label,done],i)=><button type="button" key={String(id)} data-done={!!done} onClick={()=>jump(String(id))}><span>{i+1}</span>{String(label)}</button>)}</nav><div id="mission-agreement" tabIndex={-1}><CrmMissionAgreement booking={booking||null} onReview={target=>{if(target==='slot')jump('mission-slot');else leave(target==='quote'?onQuote:target==='visit'?onVisit:onEdit);}} dossier={dossier} canEdit={canEdit} disabled={busy||dirty||closureDirty||loading||documentDirty||documentBusy||reminderDirty||reminderBusy} onDirty={setAgreementDirty} onBusy={setAgreementBusy} onQuote={()=>leave(onQuote)} onSaved={result=>{setReviewing(false);setDossier({...dossier,quote:result.quote,lead:result.lead,acceptance:result.acceptance,acceptanceHistory:[result.quote.clientAcceptance!,...(dossier.acceptanceHistory||[])].slice(0,20)});onSaved(result.lead);}}/></div><button type="button" className="crm-quiet-action" disabled={busy||agreementBusy||documentBusy||reminderBusy} onClick={()=>leave(onEdit)}>Compléter les informations du dossier<ArrowRight size={14}/></button></>}
      {!loading&&dossier&&<CrmVisitReport lead={dossier.lead}/>}
      <details className="technical-visit-access"><summary>Photos de la visite</summary><CrmVisitPhotos leadId={lead.id} readOnly/></details>
      <section className="mission-addresses" aria-label="Adresses et accès">
        {(["departure", "arrival"] as const).map((prefix) => {
          const address =
            lead[(prefix + "Address") as "departureAddress" | "arrivalAddress"];
          const quoteAddress = fields[prefix + "Address"];
          return (
            <article key={prefix}>
              <h3>
                <MapPin size={16} />
                {prefix === "departure" ? "Chargement" : "Déchargement"}
              </h3>
              <strong>
                {address || "Adresse à compléter dans le dossier"}
              </strong>
              <p>
                Étage :{" "}
                {lead[
                  (prefix + "Floor") as "departureFloor" | "arrivalFloor"
                ] || "À préciser"}
              </p>
              {fields[prefix + "Elevator"] && (
                <p>Ascenseur (devis) : {fields[prefix + "Elevator"]}</p>
              )}
              {quoteAddress && address && quoteAddress !== address && (
                <p className="mission-warning">
                  Adresse différente dans le devis : {quoteAddress}. À
                  rapprocher avant le départ.
                </p>
              )}
              {[
                ["Contact", "Contact"],
                ["Phone", "Téléphone"],
                ["Code", "Digicode"],
                ["Carry", "Portage (m)"],
                ["AccessNotes", "Accès"],
              ].map(([key, label]) =>
                fields[prefix + key] ? (
                  <p key={key}>
                    <b>{label} (devis) :</b> {fields[prefix + key]}
                  </p>
                ) : null,
              )}
            </article>
          );
        })}
      </section>
      {lead.notes && (
        <details className="mission-client-notes">
          <summary>Précisions transmises par le client</summary>
          <p>{lead.notes}</p>
        </details>
      )}
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          requestReview();
        }}
        onChange={() => {
          setDirty(true);setReviewing(false);
          setSuccess("");
        }}
      >
        <fieldset
          disabled={!canEdit || busy || agreementBusy || agreementDirty || documentBusy || documentDirty || reminderBusy || reminderDirty || closureDirty || !!booking?.closure || loading || !data || lead.status !== "confirme"}
          className="mission-fields"
        >
          <section className="mission-section" id="mission-slot" tabIndex={-1}>
            <h3>
              <span>01</span>Créneau de la mission
            </h3>
            <p>
              Incluez la préparation et les trajets dans la réservation.
              Horaires de Paris.
            </p>
            {!booking && lead.scheduledTime && (
              <p className="mission-warning">
                Ancienne affectation : {lead.assignedTruckName}. Confirmez les
                ressources du registre.
              </p>
            )}
            <div className="mission-two-columns">
              <label>
                Début
                <input
                  required
                  type="datetime-local"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                />
              </label>
              <label>
                Fin
                <input
                  required
                  type="datetime-local"
                  min={start}
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                />
              </label>
            </div>
          </section>
          <section className="mission-section" id="mission-team" tabIndex={-1}>
            <h3>
              <span>02</span>Équipe et moyens
            </h3>
            <p>Les réservations, congés et maintenances sont vérifiés sur toute la durée de la mission.</p>
            {data&&<CrmMissionResources review={selectionReview} stale={resourcesStale} onRefresh={()=>void refreshResources()} data={data} lead={dossier?.lead||lead} start={start} end={end} ids={ids} onSelection={selected=>{setIds(selected);setDirty(true);setReviewing(false);setSuccess('');}}/>}
          </section>
          <section className="mission-section" id="mission-preparation" tabIndex={-1}>
            <h3>
              <span>03</span>Préparation et consignes
            </h3>
            <p>
              Validez chaque point après vérification. Ces informations restent
              propres à cette mission.
            </p>
            <div className="mission-two-columns">
              {(["departureParking", "arrivalParking"] as const).map((key) => (
                <label key={key}>
                  Stationnement{" "}
                  {key === "departureParking" ? "au départ" : "à l’arrivée"}
                  <select
                    aria-label={
                      key === "departureParking"
                        ? "Stationnement au départ"
                        : "Stationnement à l’arrivée"
                    }
                    value={operations[key]}
                    onChange={(e) =>
                      changeOperation(
                        key,
                        e.target.value as MoveOperations[typeof key],
                      )
                    }
                  >
                    {Object.entries(parkingStates).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label as string}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <label className="mission-check">
              <input
                type="checkbox"
                checked={operations.accessVerified}
                onChange={(e) =>
                  changeOperation("accessVerified", e.target.checked)
                }
              />
              <span>
                Accès aux deux adresses vérifiés
                <small>
                  Passages, ascenseurs, portage et objets encombrants.
                </small>
              </span>
            </label>
            <label>
              Matériel à emporter
              <textarea
                aria-label="Matériel à emporter"
                rows={2}
                maxLength={3000}
                value={operations.equipmentNotes}
                onChange={(e) =>
                  changeOperation("equipmentNotes", e.target.value)
                }
                placeholder="Ex. housses, penderies, chariots, protections particulières…"
              />
            </label>
            <label className="mission-check">
              <input
                type="checkbox"
                checked={operations.equipmentReady}
                onChange={(e) =>
                  changeOperation("equipmentReady", e.target.checked)
                }
              />
              <span>Matériel préparé pour cette mission</span>
            </label>
            <label>
              Consignes pour l’équipe
              <textarea
                aria-label="Consignes pour l’équipe"
                rows={3}
                maxLength={3000}
                value={operations.instructions}
                onChange={(e) =>
                  changeOperation("instructions", e.target.value)
                }
                placeholder="Contact sur place, stationnement, ordre des opérations, précautions…"
              />
            </label>
          </section>
        </fieldset>
        <section className="mission-section" id="mission-generated-documents" tabIndex={-1}>
          <h3>
            <span>04</span>Documents liés
          </h3>
          {documentError && (
            <p role="alert" className="mission-warning">
              {documentError}
            </p>
          )}
          {dossier?.quote ? (
            <>
              <p>
                Devis {dossier.quote.reference} · {dossier.acceptance?`Version acceptée ${dossier.acceptance.quoteRevision}`:"Accord sur une version à enregistrer avant de préparer les documents"}.
                Les consignes de préparation restent dans cette fiche.
              </p>
              <div className="mission-documents">
                {(
                  [
                    ["mission", "Ordre de mission"],
                    ["lettre-voiture", "Lettre de voiture"],
                    ["devis", "Devis et annexes"],
                  ] as const
                ).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    disabled={downloading || busy || dirty || closureDirty || agreementBusy || agreementDirty || documentBusy || documentDirty || reminderBusy || reminderDirty || !dossier.acceptance}
                    onClick={() => void download(type)}
                  >
                    <Download size={15} />
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            !loading &&
            !documentError && <p>Aucun devis enregistré dans ce dossier.</p>
          )}
        </section>
        {error && (
          <div role="alert" className="mission-error">
            {error}
            <button
              type="button"
              className="crm-quiet-action"
              disabled={busy || agreementBusy || documentBusy || reminderBusy || loading}
              onClick={() => {
                if (
                  !(dirty||closureDirty||agreementDirty||documentDirty||reminderDirty) ||
                  window.confirm("Recharger et abandonner les modifications ?")
                )
                  void load();
              }}
            >
              Recharger la mission
            </button>
          </div>
        )}
        {success && (
          <p role="status" className="mission-success">
            {success}
          </p>
        )}
        {success&&booking&&!booking.cancelled&&!booking.closure&&<button type="button" className="crm-quiet-action" onClick={()=>jump('mission-departure')}>Voir les points avant le départ<ArrowRight size={14}/></button>}
        <footer className="mission-footer">{reviewing&&<CrmBookingReview start={start} end={end} resources={selectedResources} capacityWarning={capacityWarning} preparation={issues} agreementLabel={dossier?.acceptance?`Devis ${dossier.acceptance.quote.reference} · version acceptée ${dossier.acceptance.quoteRevision}`:'Accord sur la version du devis à vérifier avant le départ.'} updating={!!booking&&!booking.cancelled} disabled={!canReserve} onConfirm={()=>void save()} onBack={()=>{setReviewing(false);jump('mission-slot');}}/>}{selectedUnavailable&&<div className="mission-selection-footer"><p>{selectionReview.issues.length} moyen{selectionReview.issues.length>1?'s':''} sélectionné{selectionReview.issues.length>1?'s':''} à vérifier avant d’enregistrer.</p><button type="button" className="crm-quiet-action" onClick={()=>jump('mission-team')}>Vérifier les moyens sélectionnés<ArrowRight size={14}/></button></div>}
          <p aria-live="polite">
            {busy
              ? "Enregistrement…"
              : dirty
                ? "Modifications non enregistrées"
                : "La préparation ne modifie pas le devis ni la facturation."}
          </p>
          <div>
            <button
              disabled={
                !canReserve || reviewing
              }
              className="requests-primary"
            >
              <CalendarDays size={16} />
              {busy ? "Enregistrement…" : "Vérifier la réservation"}
            </button>
            <button
              type="button"
              className="crm-quiet-action"
              disabled={busy}
              onClick={close}
            >
              Retour au dossier
            </button>
          </div>
          {booking && !booking.cancelled && !booking.closure && (
            <button
              type="button"
              className="mission-cancel"
              disabled={busy || closureDirty || loading}
              onClick={() => void save(true)}
            >
              Annuler la réservation
            </button>
          )}
        </footer>
      </form>
      {!loading&&dossier&&<div id="mission-documents" tabIndex={-1}><CrmDocumentChecklist onAgreement={()=>jump("mission-agreement")} key={lead.id+'-'+(dossier.lead.documentChecklist?.revision||0)+'-'+(dossier.acceptance?.quoteRevision||0)} lead={dossier.lead} acceptedRevision={dossier.acceptance?.quoteRevision||0} canEdit={canEdit} disabled={busy||dirty||closureDirty||agreementDirty||agreementBusy||reminderDirty||reminderBusy} onReload={()=>{if(!documentDirty||window.confirm("Recharger les pièces et abandonner cette saisie ?"))void load();}} onDirty={setDocumentDirty} onBusy={setDocumentBusy} onSaved={updated=>{setDocumentDirty(false);setDossier(current=>current?{...current,lead:updated}:null);onSaved(updated);setSuccess('Réceptions enregistrées. Les pièces restent dans votre messagerie ou votre dossier papier.');}}/><CrmDocumentReminder key={'reminder-'+lead.id+'-'+(dossier.lead.documentChecklist?.revision||0)+'-'+(dossier.acceptance?.quoteRevision||0)} dossier={dossier} canEdit={canEdit} disabled={busy||dirty||closureDirty||agreementDirty||agreementBusy||documentDirty||documentBusy} onDirty={setReminderDirty} onBusy={setReminderBusy} onAgreement={()=>jump('mission-agreement')} onReload={()=>{if(!reminderDirty||window.confirm('Recharger le suivi et abandonner cette saisie ?'))void load();}} onSaved={saved=>{setDossier(current=>current?{...current,lead:saved}:null);onSaved(saved);}}/></div>}
      {!loading && booking && !booking.cancelled && ['confirme','termine'].includes(lead.status) && <section id="mission-closure" tabIndex={-1}><CrmMoveClosure onInvoice={onInvoice?()=>leave(onInvoice):undefined} key={booking.leadId} booking={booking} disabledReason={!canEdit?'Votre rôle ne permet pas de modifier le compte rendu.':dirty||agreementDirty||documentDirty||reminderDirty?'Enregistrez les autres modifications du dossier avant de compléter le compte rendu.':'Une opération est en cours. Patientez avant de modifier le compte rendu.'} disabled={!canEdit || busy || dirty || agreementDirty || agreementBusy || documentDirty || documentBusy || reminderDirty || reminderBusy} onBusy={setBusy} onDirty={()=>setClosureDirty(true)} onSaved={(updated,nextLead)=>{setData(current=>current?{...current,bookings:current.bookings.map(b=>b.leadId===updated.leadId?updated:b)}:current);setClosureDirty(false);setDossier(current=>current?{...current,lead:nextLead}:null);onSaved(nextLead);}}/></section>}
      </div>
    </dialog>
  );
}
