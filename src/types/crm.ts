/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MovePreparationTarget = 'summary'|'details'|'move'|'documents'|'team'|'preparation'|'closure'|'slot';

export type QuoteStatus = 'nouveau' | 'prise_contact' | 'visite_technique' | 'devis_brouillon' | 'devis_envoye' | 'confirme' | 'refuse' | 'termine';
export type FormulaType = 'conseil' | 'economique' | 'economique-plus' | 'standard' | 'confort' | 'premium';

export type ProjectType = 'particulier' | 'entreprise';
export type CrmRole = 'admin' | 'commercial' | 'logistique';

export interface CrmUser {
  id: string;
  name: string;
  email: string;
  role: CrmRole;
  avatar: string;
  title: string;
}

export interface InternalNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}
export interface TechnicalVisit {
  items: {room:string;label:string;quantity:number;unitVolume:number}[];
  departure: {floor:string;elevator:string;carry:string;notes:string};
  arrival: {floor:string;elevator:string;carry:string;notes:string};
}

export interface QuoteLead {
  acceptedQuoteRevision?:number|null;
  documentChecklist?:DocumentChecklist;
  lastCommercialContact?: {channel:'phone'|'email'|'other';outcome:'no_answer'|'exchanged'|'changes'|'callback';note:string;createdAt:string;author:string};
  moveFollowUp?: {note:string;owner:string;due:string}|null;
  technicalVisit?: TechnicalVisit;
  expectedUpdatedAt?:string;
  id: string; // e.g. WM-2026-4892
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  status: QuoteStatus;
  projectType: ProjectType;
  
  // Client Contact
  fullName: string;
  email: string;
  phone: string;

  // Departure details
  departureAddress: string;
  departureFloor: string;
  departureElevator: boolean;

  // Arrival details
  arrivalAddress: string;
  arrivalFloor: string;
  arrivalElevator: boolean;

  // Move Specifications
  volume: number; // in m3
  unknownVolume?: boolean;
  moveDate: string;
  flexibleDate: boolean;
  formula: FormulaType;
  liftRequired: boolean;
  storageRequired: boolean;
  notes: string;

  // Technical Visit tracking
  visitDate?: string;
  visitType?: 'domicile' | 'visio' | 'telephonique';
  visitStatus?: 'programmee' | 'effectuee';
  visitNotes?: string;

  // Devis status tracking
  devisStatus?: 'brouillon' | 'envoye' | 'accepte' | 'refuse';
  devisNumber?: string;

  // Planning & Logistics assignment
  assignedTruckId?: string;
  assignedTruckName?: string;
  assignedDriver?: string;
  scheduledTime?: string;
  assignedEquipment?: string[];
  teamMembers?: string[];
  refusalReason?: string;

  // Commercial & CRM tracking
  estimatedPrice: number; // in Euros
  assignedAgent: string;
  assigneeId?: string;
  assigneeName?: string;
  nextAction?: RequestAction | null;
  followUpRevision?: number;
  internalNotes: InternalNote[];
  sourceDetail?: string;
  source: string; // e.g., 'page_devis', 'modal_devis', 'estimation_volume', 'telephone', 'recommandation', 'ads', 'partenaire', 'crm_creation_manuelle'
}
export interface DocumentReceipt {received:boolean;receivedOn:string;reference:string;quoteRevision:number|null;verifiedAt:string|null;verifiedBy:string|null;}
export interface DocumentChecklist {revision:number;signedQuote:DocumentReceipt;valueDeclaration:DocumentReceipt;updatedAt:string;updatedBy:string;}

export interface CrmStats {
  totalLeads: number;
  newLeadsCount: number;
  contactedCount: number;
  quotesSentCount: number;
  confirmedCount: number;
  totalVolumeM3: number;
  totalEstimatedRevenue: number;
  conversionRate: number;
}

export interface TruckResource {
  id: string;
  name: string;
  type: string; // e.g. '30 m³ Capitonné', '20 m³ Hayon', 'Monte-meubles 10e'
  plateNumber: string;
  driver: string;
  teamSize: number;
  status: 'disponible' | 'en_mission' | 'maintenance';
}

export type QuoteDocStatus = 'en_attente' | 'envoye' | 'accepte' | 'refuse' | 'brouillon' | 'archive';
export interface QuoteDocumentItem {
  description: string;
  quantity: number;
  unitPriceHT: number;
  totalHT: number;
  unitPrice?: number;
  total?: number;
}

export interface QuoteDocument {
  id: string; // e.g. DEV-2026-089
  leadId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  moveDate: string;
  validUntil: string;
  createdAt?: string;
  validityDate?: string;
  formula: string;
  volume: number;
  volumeM3?: number;
  departureAddress: string;
  arrivalAddress: string;
  departureCity?: string;
  arrivalCity?: string;
  items: QuoteDocumentItem[];
  amountHT: number;
  tvaRate?: number;
  tvaAmount: number;
  amountTTC: number;
  depositPercentage: number;
  depositAmount: number;
  status: QuoteDocStatus;
  refusalReason?: string;
}

export type InvoiceStatus = 'brouillon' | 'envoye' | 'envoyee' | 'paye' | 'payee' | 'signe' | 'en_retard';
export type InvoiceType = 'devis' | 'acompte' | 'solde' | 'facture';

export interface InvoiceDocument {
  id: string; // e.g. FAC-2026-001
  quoteId?: string;
  leadId: string;
  type: InvoiceType;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  issueDate: string;
  dueDate: string;
  amountHT: number;
  tvaRate?: number;
  tvaAmount: number;
  amountTTC: number;
  depositAmount?: number;
  status: InvoiceStatus;
  items?: {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  type: ProjectType;
  totalMoves: number;
  totalSpent: number;
  lastMoveDate: string;
  tags: string[];
}

export interface CrmQuoteDetails { sourcePrefillVersion?: number; fields: Record<string,string>; services: {label:string;responsibility:string}[]; valuables:{label:string;value:string}[]; }
export interface CrmQuoteDraft {
  clientAcceptance?:import('../services/crmService').QuoteAcceptanceSummary;
  emailDelivery?: {revision:number;state:'sending'|'accepted'|'failed'|'uncertain';acceptedAt?:string;to?:string;reference?:string};
  document?: CrmQuoteDetails;
  id: string;
  leadId: string;
  reference: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  departureAddress: string;
  arrivalAddress: string;
  moveDate: string;
  validUntil: string;
  items: { description: string; quantity: number; unitPriceHT: number }[];
  taxRate: number | null;
  depositRate: number | null;
  amountHT: number | null;
  taxAmount: number | null;
  amountTTC: number | null;
  depositAmount: number | null;
  notes: string;
  status: 'brouillon';
  revision: number;
  createdAt: string;
  updatedAt: string;
}
export type CrmQuoteDraftUpdate = Pick<CrmQuoteDraft, 'revision' | 'items' | 'taxRate' | 'depositRate' | 'validUntil' | 'notes' | 'document'> & {acceptedQuoteRevision?:number};

export interface CrmMember {id:string;email:string;name:string;role:'gerant'|'commercial'|'secretaire';active:boolean}
export interface CrmIdentity {mode:'local'|'firebase';id:string|null;email:string|null;name:string;role:CrmMember['role']}
export interface RequestAction {type:'rappeler'|'visite'|'devis'|'relancer'|'planifier'|'facturer'|'documents';dueDate:string;note:string}
export interface FollowUpUpdate {revision:number;expectedUpdatedAt?:string;assigneeId?:string;action?:RequestAction|null;complete?:boolean;completeVisit?:true;postponeTo?:string;contact?:{channel:'phone'|'email'|'other';outcome:'no_answer'|'exchanged'|'changes'|'callback';note:string}}
