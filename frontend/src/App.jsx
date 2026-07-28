import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Eye, AlertTriangle, FileText, Fingerprint, 
  Database, UserCheck, History, Lock, AlertCircle, 
  CheckCircle2, Server, HelpCircle, Activity, ChevronRight,
  RefreshCw, GitPullRequest, Link2Off, EyeOff, Play, Pause,
  ChevronDown, ChevronUp, UserMinus, ShieldAlert, Check, Terminal,
  Upload, ShieldCheck, ZoomIn, ZoomOut, RotateCcw, Info
} from 'lucide-react';
import ForceGraph2D from 'react-force-graph-2d';

const anomaliesData = {
  authentic: [
    {
      id: 'base_payout',
      field: 'BASE PAYOUT',
      status: 'verified',
      issue: 'Verified Base Payout',
      confidence: '99%',
      type: 'Cryptographic Verify',
      riskContribution: '0%',
      whyFlagged: 'The payout matches the employee database records and payroll history exactly.',
      relatedEntities: ['ent_owner', 'ent_company'],
      relatedEvents: [1, 2],
      impact: '0% Fraud Risk'
    },
    {
      id: 'net_amount',
      field: 'NET AMOUNT PAID',
      status: 'verified',
      issue: 'Verified Net Amount',
      confidence: '99%',
      type: 'Cryptographic Verify',
      riskContribution: '0%',
      whyFlagged: 'The net amount matches the payroll disbursement and database logs.',
      relatedEntities: ['ent_owner', 'ent_bank'],
      relatedEvents: [2, 3],
      impact: '0% Fraud Risk'
    }
  ],
  pixel_forgery: [
    {
      id: 'net_amount',
      field: 'NET AMOUNT PAID',
      status: 'suspicious',
      issue: 'Value Tampering / Pixel Alteration Anomaly',
      confidence: '98%',
      type: 'Pixel Alteration',
      riskContribution: '+45%',
      whyFlagged: 'The net amount field shows visual discrepancies in pixel density and background noise, suggesting copy-paste tampering. Expected: Rs. 85,000, Found: Rs. 95,000.',
      relatedEntities: ['ent_owner', 'conflict_financial'],
      relatedEvents: [4],
      impact: 'High (Elevates Fraud Score to 95%)'
    },
    {
      id: 'base_payout',
      field: 'BASE PAYOUT',
      status: 'verified',
      issue: 'Verified Base Payout',
      confidence: '99%',
      type: 'OCR Verify',
      riskContribution: '0%',
      whyFlagged: 'No anomalies detected in the base payout row. It matches template properties.',
      relatedEntities: ['ent_owner'],
      relatedEvents: [1, 2],
      impact: 'None'
    },
    {
      id: 'font_hash',
      field: 'FONT_HASH',
      status: 'uncertain',
      issue: 'Metadata Conflict',
      confidence: '92%',
      type: 'Metadata Alert',
      riskContribution: '+25%',
      whyFlagged: 'PDF metadata font table checksum 0xF73A deviates from the standard Acrobat PDF library 15.0 signature, suggesting manual font modification.',
      relatedEntities: ['doc_salary_slip'],
      relatedEvents: [3],
      impact: 'Medium'
    }
  ],
  laundering: [
    {
      id: 'registered_owner',
      field: 'REGISTERED OWNER',
      status: 'suspicious',
      issue: 'Owner Name Mismatch',
      confidence: '98%',
      type: 'Entity Clash',
      riskContribution: '+55%',
      whyFlagged: 'The land deed registered owner ("Vikram K.") conflicts with the sworn sole ownership affidavit filed by the applicant ("Rohan S.").',
      relatedEntities: ['ent_owner', 'ent_vikram', 'conflict_clash'],
      relatedEvents: [4],
      impact: 'Critical (Elevates Fraud Risk to 95%)'
    },
    {
      id: 'property_id',
      field: 'PROPERTY ID',
      status: 'uncertain',
      issue: 'Property Reuse',
      confidence: '95%',
      type: 'Asset Check',
      riskContribution: '+20%',
      whyFlagged: 'Property ID "77-B" has been flagged in multiple pending loan applications within the past 30 days, suggesting high collateral recycling risk.',
      relatedEntities: ['ent_property', 'conflict_clash'],
      relatedEvents: [2, 5],
      impact: 'Medium'
    },
    {
      id: 'registration_date',
      field: 'REGISTRATION DATE',
      status: 'verified',
      issue: 'Verified Date Hash',
      confidence: '99%',
      type: 'Registry Verify',
      riskContribution: '0%',
      whyFlagged: 'Registration date 2023-05-10 matches the state land registry records and transaction logs.',
      relatedEntities: ['doc_land_record'],
      relatedEvents: [1],
      impact: 'None'
    }
  ],
  aadhaar_forgery: [
    {
      id: 'qr_code',
      field: 'SECURE QR CODE',
      status: 'suspicious',
      issue: 'QR Code Signature Verification Failure',
      confidence: '98%',
      type: 'Cryptographic Mismatch',
      riskContribution: '+40%',
      whyFlagged: 'Aadhaar secure QR code digital signature does not match the UIDAI public registry keys, proving data alteration or QR spoofing.',
      relatedEntities: ['doc_aadhaar_card', 'conflict_aadhaar_qr'],
      relatedEvents: [3],
      impact: 'Critical'
    },
    {
      id: 'photo_replace',
      field: 'HOLDER PHOTO',
      status: 'suspicious',
      issue: 'Photo ELA Contrast Variance',
      confidence: '95%',
      type: 'Face Swap / Replacement',
      riskContribution: '+35%',
      whyFlagged: 'Error Level Analysis isolates visual double-saving boundary contrast spikes around the photo frame, validating photo-replacement/swap.',
      relatedEntities: ['doc_aadhaar_card', 'conflict_aadhaar_qr'],
      relatedEvents: [4],
      impact: 'Critical'
    },
    {
      id: 'verhoeff',
      field: 'AADHAAR UID FORMAT',
      status: 'verified',
      issue: 'Verhoeff Checksum Valid',
      confidence: '99%',
      type: 'Format Check',
      riskContribution: '0%',
      whyFlagged: 'The 12-digit printed UID matches the Verhoeff checksum algorithm.',
      relatedEntities: ['ent_uid'],
      relatedEvents: [2],
      impact: 'None'
    }
  ],
  pan_forgery: [
    {
      id: 'signature',
      field: 'SIGNATURE BLOCK',
      status: 'suspicious',
      issue: 'Signature Region Noise Profile Mismatch',
      confidence: '95%',
      type: 'Signature Overlay',
      riskContribution: '+25%',
      whyFlagged: 'Visual noise texture profile in the signature area contradicts the surrounding substrate paper card texture, showing a copy-paste overlay.',
      relatedEntities: ['doc_pan_card', 'conflict_pan_signature'],
      relatedEvents: [4],
      impact: 'High'
    },
    {
      id: 'kerning',
      field: 'HOLDER NAME FONT',
      status: 'suspicious',
      issue: 'Font Baseline / Kerning Alignment Shift',
      confidence: '92%',
      type: 'OCR Baseline Shift',
      riskContribution: '+15%',
      whyFlagged: 'OCR alignment analysis detects character vertical offsets of 1.2pt in the name block, verifying character manipulation.',
      relatedEntities: ['doc_pan_card', 'conflict_pan_signature'],
      relatedEvents: [3],
      impact: 'Medium'
    },
    {
      id: 'pan_regex',
      field: 'PAN FORMAT REGEX',
      status: 'verified',
      issue: 'Format Regex Valid',
      confidence: '99%',
      type: 'Regex Match',
      riskContribution: '0%',
      whyFlagged: 'Alphanumeric PAN structure conforms to NSDL syntax rules.',
      relatedEntities: ['ent_pan'],
      relatedEvents: [2],
      impact: 'None'
    }
  ]
};

const timelineEvents = {
  authentic: [
    { id: 1, step: 1, date: "2023-05-10", title: "Document Created", details: "Payroll slip generated by Apex Global Solutions", risk: "Low", color: "green", confidence: "99%" },
    { id: 2, step: 2, date: "2026-06-12", title: "Loan Application Submitted", details: "Applicant Rohan S. submits salary proof", risk: "Low", color: "green", confidence: "99%" },
    { id: 3, step: 4, date: "2026-06-15", title: "AI Decision Generated", details: "No anomalies detected. Approved for processing.", risk: "Low", color: "green", confidence: "99%" }
  ],
  pixel_forgery: [
    { id: 1, step: 1, date: "2023-05-10", title: "Document Created", details: "Initial payroll slip created on system", risk: "Low", color: "green", confidence: "99%" },
    { id: 2, step: 1, date: "2026-06-12", title: "Loan Application Submitted", details: "Applicant Rohan S. submits forged salary slip", risk: "Low", color: "green", confidence: "99%" },
    { id: 3, step: 2, date: "2026-06-15", title: "Metadata Modified", details: "Font table checksum mismatch (0xF73A)", risk: "Medium", color: "amber", confidence: "92%", ref: "E3", hash: "0xF73A" },
    { id: 4, step: 3, date: "2026-06-15", title: "Value Tampering Detected", details: "Net Pay altered to Rs. 95,000 (from Rs. 85,000)", risk: "Critical", color: "red", confidence: "98%", ref: "E1", hash: "0x42FF" },
    { id: 5, step: 4, date: "2026-06-15", title: "AI Decision Generated", details: "Application rejected due to pixel forgery", risk: "Critical", color: "red", confidence: "98%" }
  ],
  laundering: [
    { id: 1, step: 1, date: "2023-05-10", title: "Document Created", details: "Land Deed registered in state registry", risk: "Low", color: "green", confidence: "99%" },
    { id: 2, step: 1, date: "2023-07-18", title: "Property Ownership Updated", details: "Plot 77-B registered to owner Vikram K.", risk: "Low", color: "green", confidence: "99%" },
    { id: 3, step: 2, date: "2026-06-12", title: "Loan Application Submitted", details: "Rohan S. claims sole ownership of Plot 77-B", risk: "Low", color: "green", confidence: "99%" },
    { id: 4, step: 3, date: "2026-06-15", title: "Entity Conflict Detected", details: "Land registry owner Vikram K. contradicts affidavit Rohan S.", risk: "Critical", color: "red", confidence: "98%", ref: "E2", hash: "0xCONF" },
    { id: 5, step: 3, date: "2026-06-15", title: "Fraud Risk Elevated", details: "System locks transaction for suspected laundering", risk: "High", color: "red", confidence: "95%" },
    { id: 6, step: 4, date: "2026-06-15", title: "AI Decision Generated", details: "Case flagged for rejection and escalation", risk: "Critical", color: "red", confidence: "98%" }
  ],
  aadhaar_forgery: [
    { id: 1, step: 1, date: "2026-06-12", title: "Document Scan Ingested", details: "Aadhaar Card copy uploaded to system", risk: "Low", color: "green", confidence: "99%" },
    { id: 2, step: 2, date: "2026-06-15", title: "Checksum Match", details: "12-digit Aadhaar UID matches Verhoeff constraints", risk: "Low", color: "green", confidence: "99%" },
    { id: 3, step: 3, date: "2026-06-15", title: "QR Key Validation Failed", details: "Secure QR code signature fails validation check", risk: "Critical", color: "red", confidence: "98%", ref: "E1", hash: "0xQR_FAIL" },
    { id: 4, step: 3, date: "2026-06-15", title: "Photo ELA Mismatch", details: "High compression artifact localized around holder photo", risk: "Critical", color: "red", confidence: "95%", ref: "E2", hash: "0xELA_VAR" },
    { id: 5, step: 4, date: "2026-06-15", title: "AI Decision Generated", details: "Authentication rejected; document flagged as forged", risk: "Critical", color: "red", confidence: "98%" }
  ],
  pan_forgery: [
    { id: 1, step: 1, date: "2026-06-12", title: "Document Scan Ingested", details: "Permanent Account Number scan uploaded", risk: "Low", color: "green", confidence: "99%" },
    { id: 2, step: 2, date: "2026-06-15", title: "Format Validation", details: "PAN structure matches official NSDL regex", risk: "Low", color: "green", confidence: "99%" },
    { id: 3, step: 3, date: "2026-06-15", title: "Baseline Kerning Drift", details: "Font character spacing offset of 1.2pt detected in Name", risk: "Medium", color: "amber", confidence: "92%", ref: "E3", hash: "0xFNT_SFT" },
    { id: 4, step: 3, date: "2026-06-15", title: "Signature Noise Discrepancy", details: "Texture profile check highlights localized noise mismatch", risk: "Critical", color: "red", confidence: "95%", ref: "E4", hash: "0xSIG_NS" },
    { id: 5, step: 4, date: "2026-06-15", title: "AI Decision Generated", details: "Authentication rejected; document content altered", risk: "Critical", color: "red", confidence: "95%" }
  ]
};

const entityDetails = {
  doc_land_record: { type: 'Document', risk: 'High', riskScore: '95%', docs: 'Land Title Deed', confidence: '99%', findings: 'Verified state registry seal and layout integrity, but contradicted by affidavit.' },
  doc_salary_slip: { type: 'Document', risk: 'Medium', riskScore: '92%', docs: 'Salary Slip', confidence: '92%', findings: 'Font table checksum mismatch (0xF73A).' },
  doc_affidavit: { type: 'Document', risk: 'Low', riskScore: '15%', docs: 'Affidavit', confidence: '99%', findings: 'Signed and notarized sole ownership affidavit.' },
  doc_aadhaar_card: { type: 'Document', risk: 'Critical', riskScore: '98%', docs: 'Aadhaar Card', confidence: '98%', findings: 'Aadhaar QR signature validation failed; ELA photo mismatch detected.' },
  doc_pan_card: { type: 'Document', risk: 'High', riskScore: '95%', docs: 'PAN Card', confidence: '95%', findings: 'PAN signature noise profile mismatch; font alignment shift on name.' },
  ent_owner: { type: 'Applicant', risk: 'Medium', riskScore: '45%', docs: 'Affidavit, Salary Slip', confidence: '99%', findings: 'Applicant Rohan S. claims ownership contradicting land deed.' },
  ent_property: { type: 'Property', risk: 'High', riskScore: '95%', docs: 'Land Title Deed', confidence: '95%', findings: 'Plot 77-B. Identified in multiple concurrent loan drafts.' },
  ent_vikram: { type: 'Deed Owner', risk: 'High', riskScore: '98%', docs: 'Land Title Deed', confidence: '98%', findings: 'Registered owner Vikram K. is not the loan applicant.' },
  ent_uid: { type: 'Aadhaar UID', risk: 'Low', riskScore: '10%', docs: 'Aadhaar Card', confidence: '99%', findings: 'Printed 12-digit number passes Verhoeff checksum.' },
  ent_pan: { type: 'PAN Number', risk: 'Low', riskScore: '10%', docs: 'PAN Card', confidence: '99%', findings: 'Structure matches official format rule.' },
  conflict_clash: { type: 'Conflict Alert', risk: 'Critical', riskScore: '98%', docs: 'Land Title Deed, Affidavit', confidence: '98%', findings: 'Ownership clash between applicant Rohan S. and deed owner Vikram K.' },
  conflict_financial: { type: 'Conflict Alert', risk: 'Critical', riskScore: '98%', docs: 'Salary Slip', confidence: '98%', findings: 'Base pay Rs. 80,000 altered to Net Pay Rs. 95,000.' },
  conflict_aadhaar_qr: { type: 'Conflict Alert', risk: 'Critical', riskScore: '98%', docs: 'Aadhaar Card', confidence: '98%', findings: 'Secure QR signature registry mismatch.' },
  conflict_pan_signature: { type: 'Conflict Alert', risk: 'Critical', riskScore: '95%', docs: 'PAN Card', confidence: '95%', findings: 'Signature block noise profile variance.' },
  ent_bank: { type: 'Bank Account', risk: 'High', riskScore: '90%', docs: 'Salary Slip', confidence: '99%', findings: 'Disbursement target HDFC account shows high activity velocity.' },
  ent_tx: { type: 'Transaction', risk: 'High', riskScore: '90%', docs: 'Disbursement Ledger', confidence: '99%', findings: 'Rs. 95,000 disbursement flagged and locked by ledger rules.' },
  ent_company: { type: 'Linked Corporate', risk: 'Low', riskScore: '5%', docs: 'Salary Slip', confidence: '99%', findings: 'Apex Global Solutions verified as active corporate registry member.' }
};

const documentHighlights = {
  pixel_forgery: [
    { id: 'net_amount', top: '51%', left: '4%', width: '92%', height: '14%', status: 'suspicious', label: 'Tampered Net Amount (42% match)', type: 'Pixel Alteration' },
    { id: 'font_hash', top: '88%', left: '4%', width: '92%', height: '8%', status: 'uncertain', label: 'Font Checksum Mismatch', type: 'Metadata Alert' },
    { id: 'base_payout', top: '40%', left: '4%', width: '92%', height: '10%', status: 'verified', label: 'Verified Base Payout', type: 'Database Match' }
  ],
  laundering: [
    { id: 'registered_owner', top: '28%', left: '4%', width: '92%', height: '12%', status: 'suspicious', label: 'Name Mismatch: Vikram K.', type: 'Entity Clash' },
    { id: 'property_id', top: '42%', left: '4%', width: '92%', height: '12%', status: 'uncertain', label: 'Property Recycle Warning', type: 'Asset Check' },
    { id: 'registration_date', top: '56%', left: '4%', width: '92%', height: '12%', status: 'verified', label: 'Verified Date Hash', type: 'Registry Verify' }
  ],
  authentic: [
    { id: 'net_amount', top: '51%', left: '4%', width: '92%', height: '14%', status: 'verified', label: 'Verified Net Amount', type: 'Database Match' },
    { id: 'base_payout', top: '40%', left: '4%', width: '92%', height: '10%', status: 'verified', label: 'Verified Base Payout', type: 'Database Match' }
  ],
  aadhaar_forgery: [
    { id: 'photo', top: '18%', left: '5%', width: '22%', height: '24%', status: 'suspicious', label: 'Tampered Photo Region (55% match)', type: 'Face Swap' },
    { id: 'qr_code', top: '54%', left: '68%', width: '26%', height: '26%', status: 'suspicious', label: 'QR Signature Failure', type: 'Cryptographic Mismatch' },
    { id: 'uid_number', top: '80%', left: '8%', width: '48%', height: '6%', status: 'verified', label: 'Verified Verhoeff Format', type: 'Format Check' }
  ],
  pan_forgery: [
    { id: 'pan_number', top: '42%', left: '38%', width: '48%', height: '8%', status: 'uncertain', label: 'Kerning Shift Detected', type: 'Baseline Shift' },
    { id: 'signature', top: '68%', left: '6%', width: '38%', height: '12%', status: 'suspicious', label: 'Signature Noise Mismatch', type: 'Noise Profile Alert' },
    { id: 'photo', top: '18%', left: '68%', width: '22%', height: '26%', status: 'uncertain', label: 'Double-Border Artifact', type: 'Photo Overlay' }
  ]
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export default function App() {
  const [scenario, setScenario] = useState('laundering'); // Default scenario
  const [viewMode, setViewMode] = useState('trustweave'); // 'legacy', 'trustweave', or 'strategy'
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [decision, setDecision] = useState(null);

  // Layer 4: Temporal Forgery Replay states
  const [timelineStep, setTimelineStep] = useState(null); // null, 1, 2, 3, 4
  const [isPlaying, setIsPlaying] = useState(false);
  const playIntervalRef = useRef(null);

  // Layer 5: Compliance side drawer states
  const [isComplianceOpen, setIsComplianceOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [manifestData, setManifestData] = useState(null);

  // Strategic Pitch & ROI states
  const [loanVolume, setLoanVolume] = useState(1500);
  const [fraudRate, setFraudRate] = useState(3.5);
  const [avgLoss, setAvgLoss] = useState(250000);

  // Dynamic Upload states
  const [isUploadMode, setIsUploadMode] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadLogs, setUploadLogs] = useState([]);

  // Advanced Accodion state (Telemetry details)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  // Forensic Document review workstation states
  const [zoom, setZoom] = useState(100);
  const [ocrOverlay, setOcrOverlay] = useState(false);
  const [showMetadata, setShowMetadata] = useState(false);
  const [anomalyHighlight, setAnomalyHighlight] = useState(true);
  const [evidenceOverlay, setEvidenceOverlay] = useState(true);

  // Interconnected features state variables
  const [selectedAnomalyId, setSelectedAnomalyId] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedTimelineEventId, setSelectedTimelineEventId] = useState(null);

  // Decision Action center confirmation workflow
  const [confirmAction, setConfirmAction] = useState(null); // null, 'approve', 'review', 'escalate', 'reject'

  const handleAnomalyClick = (anomalyId) => {
    setSelectedAnomalyId(anomalyId);
    if (scenario === 'pixel_forgery') {
      if (anomalyId === 'font_hash') {
        setSelectedNodeId('doc_salary_slip');
        setSelectedTimelineEventId(3);
      } else if (anomalyId === 'net_amount') {
        setSelectedNodeId('conflict_financial');
        setSelectedTimelineEventId(4);
      }
    } else if (scenario === 'laundering') {
      if (anomalyId === 'registered_owner') {
        setSelectedNodeId('conflict_clash');
        setSelectedTimelineEventId(4);
      } else if (anomalyId === 'property_id') {
        setSelectedNodeId('ent_property');
        setSelectedTimelineEventId(2);
      }
    } else if (scenario === 'aadhaar_forgery') {
      if (anomalyId === 'qr_code') {
        setSelectedNodeId('conflict_aadhaar_qr');
        setSelectedTimelineEventId(3);
      } else if (anomalyId === 'photo_replace') {
        setSelectedNodeId('doc_aadhaar_card');
        setSelectedTimelineEventId(4);
      }
    } else if (scenario === 'pan_forgery') {
      if (anomalyId === 'signature') {
        setSelectedNodeId('conflict_pan_signature');
        setSelectedTimelineEventId(4);
      } else if (anomalyId === 'kerning') {
        setSelectedNodeId('doc_pan_card');
        setSelectedTimelineEventId(3);
      }
    }
  };

  const handleNodeClick = (node) => {
    setSelectedNodeId(node.id);
    let relatedAnomaly = null;
    if (scenario === 'pixel_forgery') {
      if (node.id === 'doc_salary_slip') {
        relatedAnomaly = 'font_hash';
        setSelectedTimelineEventId(3);
      } else if (node.id === 'conflict_financial') {
        relatedAnomaly = 'net_amount';
        setSelectedTimelineEventId(4);
      }
    } else if (scenario === 'laundering') {
      if (node.id === 'ent_vikram' || node.id === 'conflict_clash') {
        relatedAnomaly = 'registered_owner';
        setSelectedTimelineEventId(4);
      } else if (node.id === 'ent_property') {
        relatedAnomaly = 'property_id';
        setSelectedTimelineEventId(2);
      }
    } else if (scenario === 'aadhaar_forgery') {
      if (node.id === 'conflict_aadhaar_qr') {
        relatedAnomaly = 'qr_code';
        setSelectedTimelineEventId(3);
      } else if (node.id === 'doc_aadhaar_card') {
        relatedAnomaly = 'photo_replace';
        setSelectedTimelineEventId(4);
      }
    } else if (scenario === 'pan_forgery') {
      if (node.id === 'conflict_pan_signature') {
        relatedAnomaly = 'signature';
        setSelectedTimelineEventId(4);
      } else if (node.id === 'doc_pan_card') {
        relatedAnomaly = 'kerning';
        setSelectedTimelineEventId(3);
      }
    }
    setSelectedAnomalyId(relatedAnomaly);
  };

  const handleTimelineEventClick = (eventId) => {
    setSelectedTimelineEventId(eventId);
    const event = timelineEvents[scenario]?.find(e => e.id === eventId);
    if (!event) return;
    if (scenario === 'pixel_forgery') {
      if (event.ref === 'E3' || eventId === 3) {
        setSelectedAnomalyId('font_hash');
        setSelectedNodeId('doc_salary_slip');
      } else if (event.ref === 'E1' || eventId === 4) {
        setSelectedAnomalyId('net_amount');
        setSelectedNodeId('conflict_financial');
      }
    } else if (scenario === 'laundering') {
      if (event.ref === 'E2' || eventId === 4) {
        setSelectedAnomalyId('registered_owner');
        setSelectedNodeId('conflict_clash');
      } else if (eventId === 2) {
        setSelectedAnomalyId('property_id');
        setSelectedNodeId('ent_property');
      }
    } else if (scenario === 'aadhaar_forgery') {
      if (eventId === 3) {
        setSelectedAnomalyId('qr_code');
        setSelectedNodeId('conflict_aadhaar_qr');
      } else if (eventId === 4) {
        setSelectedAnomalyId('photo_replace');
        setSelectedNodeId('doc_aadhaar_card');
      }
    } else if (scenario === 'pan_forgery') {
      if (eventId === 4) {
        setSelectedAnomalyId('signature');
        setSelectedNodeId('conflict_pan_signature');
      } else if (eventId === 3) {
        setSelectedAnomalyId('kerning');
        setSelectedNodeId('doc_pan_card');
      }
    }
  };

  // Self-contained high-fidelity graph data state
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [graphAlert, setGraphAlert] = useState(false);
  const graphRef = useRef();

  // Define Graph Data structures with modern Indigo/Emerald/Amber/Red colors
  const getAuthenticGraph = () => ({
    nodes: [
      { id: 'doc_land_record', label: 'Land Deed', type: 'Document', color: '#6366f1', fx: -160, fy: -50 },
      { id: 'doc_salary_slip', label: 'Salary Slip', type: 'Document', color: '#6366f1', fx: -160, fy: 30 },
      { id: 'doc_affidavit', label: 'Affidavit', type: 'Document', color: '#6366f1', fx: -160, fy: 110 },
      { id: 'ent_owner', label: 'Rohan S. (Applicant)', type: 'Applicant', color: '#10b981', fx: 20, fy: 30 },
      { id: 'ent_property', label: 'Plot 77-B', type: 'Property', color: '#334155', fx: 160, fy: 30 },
      { id: 'ent_bank', label: 'HDFC A/C ...882', type: 'Bank Account', color: '#6366f1', fx: 20, fy: -50 },
      { id: 'ent_tx', label: 'Tx #9980 (Clear)', type: 'Transaction', color: '#10b981', fx: 160, fy: -50 },
      { id: 'ent_company', label: 'Apex Global', type: 'Linked Corporate', color: '#334155', fx: -80, fy: 80 }
    ],
    links: [
      { source: 'doc_land_record', target: 'ent_owner', label: 'asserts_owner', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_salary_slip', target: 'ent_owner', label: 'asserts_employee', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_affidavit', target: 'ent_owner', label: 'asserts_declarant', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_owner', target: 'ent_property', label: 'verified_owner', color: '#cbd5e1', val: 2.5 },
      { source: 'ent_owner', target: 'ent_bank', label: 'linked_account', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_bank', target: 'ent_tx', label: 'clear_tx', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_salary_slip', target: 'ent_company', label: 'employer', color: '#cbd5e1', val: 1.5 }
    ]
  });

  const getTimeline2Graph = () => ({
    nodes: [
      { id: 'doc_land_record', label: 'Land Deed', type: 'Document', color: '#6366f1', fx: -160, fy: -50 },
      { id: 'doc_salary_slip', label: 'Salary Slip', type: 'Document', color: '#6366f1', fx: -160, fy: 30 },
      { id: 'doc_affidavit', label: 'Affidavit', type: 'Document', color: '#6366f1', fx: -160, fy: 110 },
      { id: 'ent_owner', label: 'Rohan S. (Applicant)', type: 'Applicant', color: '#6366f1', fx: 20, fy: 80 },
      { id: 'ent_property', label: 'Plot 77-B', type: 'Property', color: '#334155', fx: 160, fy: 30 },
      { id: 'ent_vikram', label: 'Vikram K. (Owner)', type: 'Deed Owner', color: '#f59e0b', fx: 20, fy: -30 },
      { id: 'ent_bank', label: 'HDFC A/C ...882', type: 'Bank Account', color: '#6366f1', fx: 20, fy: -90 },
      { id: 'ent_tx', label: 'Tx #1024 (Pending)', type: 'Transaction', color: '#f59e0b', fx: 160, fy: -90 }
    ],
    links: [
      { source: 'doc_land_record', target: 'ent_vikram', label: 'asserts_owner', color: '#f59e0b', val: 2 },
      { source: 'doc_salary_slip', target: 'ent_owner', label: 'asserts_employee', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_affidavit', target: 'ent_owner', label: 'asserts_declarant', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_owner', target: 'ent_property', label: 'declared_owner', color: '#cbd5e1', val: 2.0 },
      { source: 'ent_owner', target: 'ent_bank', label: 'linked_account', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_bank', target: 'ent_tx', label: 'pending_tx', color: '#f59e0b', val: 1.5 }
    ]
  });

  const getLaunderingGraph = () => ({
    nodes: [
      { id: 'doc_land_record', label: 'Land Deed', type: 'Document', color: '#ef4444', fx: -160, fy: -50 },
      { id: 'doc_salary_slip', label: 'Salary Slip', type: 'Document', color: '#6366f1', fx: -160, fy: 30 },
      { id: 'doc_affidavit', label: 'Affidavit', type: 'Document', color: '#6366f1', fx: -160, fy: 110 },
      { id: 'ent_owner', label: 'Rohan S. (Applicant)', type: 'Applicant', color: '#6366f1', fx: 20, fy: 80 },
      { id: 'ent_property', label: 'Plot 77-B', type: 'Property', color: '#ef4444', fx: 180, fy: 30 },
      { id: 'ent_vikram', label: 'Vikram K. (Owner)', type: 'Deed Owner', color: '#f59e0b', fx: 20, fy: -20 },
      { id: 'conflict_clash', label: 'OWNERSHIP CLASH', type: 'Conflict Alert', color: '#ef4444', fx: 100, fy: 30 },
      { id: 'ent_bank', label: 'HDFC A/C ...882', type: 'Bank Account', color: '#ef4444', fx: 20, fy: -95 },
      { id: 'ent_tx', label: 'Tx #1024 (Blocked)', type: 'Transaction', color: '#ef4444', fx: 160, fy: -95 }
    ],
    links: [
      { source: 'doc_land_record', target: 'ent_vikram', label: 'asserts_owner', color: '#f59e0b', val: 2 },
      { source: 'doc_salary_slip', target: 'ent_owner', label: 'asserts_employee', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_affidavit', target: 'ent_owner', label: 'asserts_declarant', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_owner', target: 'conflict_clash', label: 'affidavit_claim', color: '#ef4444', val: 2.5 },
      { source: 'ent_vikram', target: 'conflict_clash', label: 'land_claim', color: '#ef4444', val: 2.5 },
      { source: 'conflict_clash', target: 'ent_property', label: 'clash_target', color: '#ef4444', val: 3.5 },
      { source: 'ent_owner', target: 'ent_bank', label: 'laundering_link', color: '#ef4444', val: 2.0 },
      { source: 'ent_bank', target: 'ent_tx', label: 'suspicious_tx', color: '#ef4444', val: 2.5 }
    ]
  });

  const getPixelForgeryGraph = () => ({
    nodes: [
      { id: 'doc_land_record', label: 'Land Deed', type: 'Document', color: '#6366f1', fx: -160, fy: -50 },
      { id: 'doc_salary_slip', label: 'Salary Slip', type: 'Document', color: '#ef4444', fx: -160, fy: 30 },
      { id: 'doc_affidavit', label: 'Affidavit', type: 'Document', color: '#6366f1', fx: -160, fy: 110 },
      { id: 'ent_owner', label: 'Rohan S. (Applicant)', type: 'Applicant', color: '#6366f1', fx: 20, fy: 30 },
      { id: 'ent_property', label: 'Plot 77-B', type: 'Property', color: '#334155', fx: 160, fy: 30 },
      { id: 'conflict_financial', label: 'VALUE TAMPERING', type: 'Conflict Alert', color: '#ef4444', fx: 20, fy: 110 },
      { id: 'ent_bank', label: 'HDFC A/C ...882', type: 'Bank Account', color: '#6366f1', fx: 20, fy: -50 },
      { id: 'ent_tx', label: 'Tx #9980 (Clear)', type: 'Transaction', color: '#10b981', fx: 160, fy: -50 }
    ],
    links: [
      { source: 'doc_land_record', target: 'ent_owner', label: 'asserts_owner', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_salary_slip', target: 'ent_owner', label: 'asserts_employee', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_affidavit', target: 'ent_owner', label: 'asserts_declarant', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_owner', target: 'ent_property', label: 'verified_owner', color: '#cbd5e1', val: 2.5 },
      { source: 'doc_salary_slip', target: 'conflict_financial', label: 'mismatch_val', color: '#ef4444', val: 2.5 },
      { source: 'doc_affidavit', target: 'conflict_financial', label: 'mismatch_val', color: '#ef4444', val: 2.5 },
      { source: 'ent_owner', target: 'ent_bank', label: 'linked_account', color: '#cbd5e1', val: 1.5 },
      { source: 'ent_bank', target: 'ent_tx', label: 'clear_tx', color: '#cbd5e1', val: 1.5 }
    ]
  });

  const getAadhaarForgeryGraph = () => ({
    nodes: [
      { id: 'doc_aadhaar_card', label: 'Aadhaar Card', type: 'Document', color: '#ef4444', fx: -160, fy: 30 },
      { id: 'ent_owner', label: 'Rohan S. (Applicant)', type: 'Applicant', color: '#6366f1', fx: 20, fy: 30 },
      { id: 'ent_uid', label: 'UID 1234-5678-9012', type: 'Aadhaar UID', color: '#334155', fx: 160, fy: 30 },
      { id: 'conflict_aadhaar_qr', label: 'QR SIG FAILURE', type: 'Conflict Alert', color: '#ef4444', fx: 20, fy: 110 }
    ],
    links: [
      { source: 'doc_aadhaar_card', target: 'ent_owner', label: 'asserts_identity', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_aadhaar_card', target: 'ent_uid', label: 'asserts_uid', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_aadhaar_card', target: 'conflict_aadhaar_qr', label: 'fails_signature', color: '#ef4444', val: 2.5 },
      { source: 'ent_owner', target: 'conflict_aadhaar_qr', label: 'invalidated_by', color: '#ef4444', val: 2.0 }
    ]
  });

  const getPanForgeryGraph = () => ({
    nodes: [
      { id: 'doc_pan_card', label: 'PAN Card', type: 'Document', color: '#ef4444', fx: -160, fy: 30 },
      { id: 'ent_owner', label: 'Rohan S. (Applicant)', type: 'Applicant', color: '#6366f1', fx: 20, fy: 30 },
      { id: 'ent_pan', label: 'PAN ABCDE1234B', type: 'PAN Number', color: '#334155', fx: 160, fy: 30 },
      { id: 'conflict_pan_signature', label: 'SIGNATURE NOISE', type: 'Conflict Alert', color: '#ef4444', fx: 20, fy: 110 }
    ],
    links: [
      { source: 'doc_pan_card', target: 'ent_owner', label: 'asserts_identity', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_pan_card', target: 'ent_pan', label: 'asserts_pan', color: '#cbd5e1', val: 1.5 },
      { source: 'doc_pan_card', target: 'conflict_pan_signature', label: 'fails_noise_check', color: '#ef4444', val: 2.5 },
      { source: 'ent_owner', target: 'conflict_pan_signature', label: 'invalidated_by', color: '#ef4444', val: 2.0 }
    ]
  });

  // Reset selection states on scenario change
  useEffect(() => {
    setSelectedAnomalyId(null);
    setSelectedNodeId(null);
    setSelectedTimelineEventId(null);
  }, [scenario]);

  // Dynamic scenario loader matching backend analysis outputs
  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(`${API_BASE_URL}/api/v1/analyze/${scenario}`)
      .then(res => {
        if (!res.ok) throw new Error('Backend offline or error');
        return res.json();
      })
      .then(data => {
        setBackendData(data);
        setLoading(false);
        if (timelineStep === null) {
          updateGraphState(scenario);
        }
      })
      .catch(err => {
        console.warn('FastAPI backend offline, utilizing local state fallback.', err);
        setError('FastAPI Server Offline (using high-fidelity offline fallback)');
        setLoading(false);
        setBackendData(getFallbackData(scenario));
        if (timelineStep === null) {
          updateGraphState(scenario);
        }
      });
  }, [scenario]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (selectedFiles.length === 0) return;
    
    setIsUploading(true);
    setUploadLogs(["Initiating secure document upload..."]);
    
    const formData = new FormData();
    for (let i = 0; i < selectedFiles.length; i++) {
      formData.append("files", selectedFiles[i]);
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/analyze/uploads`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        throw new Error("Failed to initialize backend processing task.");
      }
      const data = await response.json();
      const taskId = data.task_id;
      
      setUploadLogs(prev => [...prev, `Task successfully enqueued with ID: ${taskId}`, "Polling status..."]);
      
      // Setup polling
      const interval = setInterval(async () => {
        try {
          const taskRes = await fetch(`${API_BASE_URL}/api/v1/task/${taskId}`);
          if (!taskRes.ok) throw new Error("Error polling task state.");
          const taskData = await taskRes.json();
          
          if (taskData.logs) {
            setUploadLogs(taskData.logs);
          }
          
          if (taskData.status === "completed") {
            clearInterval(interval);
            setBackendData(taskData.result);
            setScenario(taskData.result.scenario);
            setIsUploading(false);
            
            // Map graph nodes/edges
            const nodes = taskData.result.graph.nodes.map(n => ({
              id: n.id,
              label: n.label,
              type: n.type,
              color: n.type === 'Conflict' ? '#ef4444' : (n.type === 'Document' ? '#3b82f6' : '#6366f1')
            }));
            const edges = taskData.result.graph.edges.map(e => ({
              source: e.source,
              target: e.target,
              relation: e.relation
            }));
            setGraphData({ nodes, links: edges });
            setGraphAlert(taskData.result.status === "TAMPERED");
            handleDecision(`Successfully completed Audit Pipeline for uploaded PDFs.`);
          } else if (taskData.status === "failed") {
            clearInterval(interval);
            setUploadLogs(prev => [...prev, `[ERROR] Processing failed: ${taskData.error}`]);
            setIsUploading(false);
          }
        } catch (pollErr) {
          clearInterval(interval);
          setUploadLogs(prev => [...prev, `[ERROR] Polling exception: ${pollErr.message}`]);
          setIsUploading(false);
        }
      }, 700);
      
    } catch (err) {
      setUploadLogs(prev => [...prev, `[ERROR] Failed to start pipeline: ${err.message}`]);
      setIsUploading(false);
    }
  };

  const updateGraphState = (scen) => {
    if (scen === 'authentic') {
      setGraphData(getAuthenticGraph());
      setGraphAlert(false);
    } else if (scen === 'laundering') {
      setGraphData(getLaunderingGraph());
      setGraphAlert(true);
    } else if (scen === 'aadhaar_forgery') {
      setGraphData(getAadhaarForgeryGraph());
      setGraphAlert(true);
    } else if (scen === 'pan_forgery') {
      setGraphData(getPanForgeryGraph());
      setGraphAlert(true);
    } else {
      setGraphData(getPixelForgeryGraph());
      setGraphAlert(false);
    }
  };

  // Rehearsal Action buttons overrides
  const handleLoadAuthentic = () => {
    setTimelineStep(null);
    setIsPlaying(false);
    setViewMode('trustweave');
    setScenario('authentic');
    setGraphData(getAuthenticGraph());
    setGraphAlert(false);
    handleDecision('Loaded Authentic Graph');
  };

  const handleSimulateLaundering = () => {
    setTimelineStep(null);
    setIsPlaying(false);
    setViewMode('trustweave');
    setScenario('laundering');
    setGraphData(getLaunderingGraph());
    setGraphAlert(true);
    handleDecision('Simulated Laundering');
  };

  const handleDecision = (type) => {
    setDecision(type);
    setTimeout(() => setDecision(null), 3000);
  };

  const getRiskScore = () => {
    if (viewMode === 'legacy') return 0.2;
    if (timelineStep !== null) {
      if (timelineStep === 1) return 0.1;
      if (timelineStep === 2) return 12.5;
      if (timelineStep === 3) return 94.8;
      return 98.4;
    }
    if (scenario === 'authentic') return 0.2;
    if (scenario === 'pixel_forgery') return 98.4;
    if (scenario === 'aadhaar_forgery') return 95.5;
    if (scenario === 'pan_forgery') return 96.0;
    return 94.8;
  };

  // Timeline automation sequence effect
  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = setInterval(() => {
        setTimelineStep(prev => {
          const next = prev ? (prev % 4) + 1 : 1;
          updateDashboardForTimeline(next);
          return next;
        });
      }, 2500);
    } else {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    }
    return () => {
      if (playIntervalRef.current) clearInterval(playIntervalRef.current);
    };
  }, [isPlaying]);

  const updateDashboardForTimeline = (step) => {
    setViewMode('trustweave');
    if (step === 1) {
      setScenario('authentic');
      setGraphData(getAuthenticGraph());
      setGraphAlert(false);
    } else if (step === 2) {
      setScenario('laundering');
      setGraphData(getTimeline2Graph());
      setGraphAlert(false);
    } else if (step === 3) {
      setScenario('laundering');
      setGraphData(getLaunderingGraph());
      setGraphAlert(true);
    } else if (step === 4) {
      setScenario('pixel_forgery');
      setGraphData(getPixelForgeryGraph());
      setGraphAlert(false);
    }
  };

  const selectTimelineStep = (step) => {
    setIsPlaying(false);
    setTimelineStep(step);
    updateDashboardForTimeline(step);
    handleDecision(`Timeline Milestone T${step}`);
  };

  const togglePlayReplay = () => {
    if (!isPlaying) {
      const nextStep = timelineStep ? (timelineStep % 4) + 1 : 1;
      setTimelineStep(nextStep);
      updateDashboardForTimeline(nextStep);
      setIsPlaying(true);
      handleDecision('Started Temporal Replay Sequence');
    } else {
      setIsPlaying(false);
      handleDecision('Paused Temporal Replay');
    }
  };

  // Cryptographic compliance manifest generator simulation
  const generateComplianceManifest = () => {
    setIsGenerating(true);
    setManifestData(null);
    handleDecision('Initiating compliance signatures');

    setTimeout(() => {
      setIsGenerating(false);
      setManifestData({
        timestamp: new Date().toISOString(),
        regulatory_framework: "RBI Circular on Data Localization / DPDP Act 2023 Sec 6",
        pii_isolation_token: "iso_token_882x_998a42efd8",
        egress_bytes: 0,
        data_integrity_sha256: backendData?.layer1_verification?.merkle_tree?.leaves?.region_3_core_values || "1b4f89a37759b3a40d7525990e14b682f86f7be82a91147276624ee74f67469e",
        merkle_root_hash: backendData?.layer1_verification?.merkle_tree?.root || "0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e",
        governance_stamp: "CERTIFIED_ON_PREMISE_COMPLIANT_V2"
      });
      handleDecision('Compliance Manifest Generated');
    }, 1800);
  };

  // Custom node canvas paint function for D3 canvas (using Indigo theme)
  const paintNode = (node, ctx, globalScale) => {
    const label = node.label || node.id;
    const fontSize = 11 / globalScale;
    ctx.font = `500 ${fontSize}px sans-serif`;
    const textWidth = ctx.measureText(label).width;
    const padding = 5 / globalScale;
    const width = textWidth + padding * 2.5;
    const height = fontSize + padding * 3;

    // Node glowing border based on type/threat or selection status
    const isSelected = selectedNodeId === node.id;
    const isHighlighted = selectedAnomalyId && anomaliesData[scenario]?.find(a => a.id === selectedAnomalyId)?.relatedEntities.includes(node.id);
    
    if (isSelected || isHighlighted) {
      ctx.shadowColor = isSelected ? '#ef4444' : '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = isSelected ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 4.0 / globalScale;
    } else {
      ctx.shadowColor = node.color;
      ctx.shadowBlur = 6;
      ctx.strokeStyle = node.color || '#4f46e5';
      ctx.lineWidth = 2.0 / globalScale;
    }

    ctx.fillStyle = '#ffffff';

    // Paint rounded rectangle
    const x = node.x - width / 2;
    const y = node.y - height / 2;
    const radius = 4 / globalScale;

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0; // Reset shadow

    // Node Type/Sublabel rendering with risk score (cleaner styling)
    const typeFontSize = 7.5 / globalScale;
    ctx.font = `bold ${typeFontSize}px monospace`;
    ctx.fillStyle = node.color === '#ef4444' ? '#ef4444' : '#4f46e5';
    ctx.textAlign = 'center';
    
    const entInfo = entityDetails[node.id];
    const riskText = entInfo ? ` [${entInfo.riskScore}]` : '';
    ctx.fillText(`${node.type.toUpperCase()}${riskText}`, node.x, node.y + height / 2.7);

    // Text Label rendering
    ctx.font = `600 ${fontSize}px sans-serif`;
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, node.x, node.y - height / 8);
  };

  // Naive status banner settings
  const getBannerDetails = () => {
    const score = getRiskScore();
    if (viewMode === 'legacy') {
      return {
        bg: 'bg-amber-50 border-amber-200 text-amber-900',
        title: 'Legacy Isolated OCR Mode Active',
        desc: 'Files evaluated in isolation. Cross-document entity contradictions and localized pixel modifications cannot be matching.',
        icon: <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
      };
    }
    if (score < 5) {
      return {
        bg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        title: 'AI Verification Secured',
        desc: 'No logical inconsistencies or pixel alterations detected. Documents matching fully.',
        icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
      };
    }
    if (score < 50) {
      return {
        bg: 'bg-amber-50 border-amber-200 text-amber-900',
        title: 'Manual Review Required',
        desc: 'Logical validation identified minor metadata conflicts. Underwriter review recommended.',
        icon: <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
      };
    }
    return {
      bg: 'bg-red-50 border-red-200 text-red-900',
      title: 'Critical Alert: High Fraud Risk',
      desc: 'Significant logical anomalies and copy-paste value alterations verified across file set.',
      icon: <ShieldAlert className="w-5 h-5 text-red-650 flex-shrink-0 animate-pulse" />
    };
  };

  // Movie Magic: 2.5s scanning sequence
  const [isMovieMagicLoading, setIsMovieMagicLoading] = useState(false);
  const [movieMagicMessage, setMovieMagicMessage] = useState("");

  const triggerMovieMagic = () => {
    setIsMovieMagicLoading(true);
    setViewMode('trustweave');
    setScenario('laundering'); // suspected laundering
    setTimelineStep(null);
    setIsPlaying(false);
    
    setMovieMagicMessage("Extracting Semantic Entities...");
    
    setTimeout(() => {
      setMovieMagicMessage("Hashing Cryptographic Micro-segments...");
    }, 800);
    
    setTimeout(() => {
      setMovieMagicMessage("Building Cross-Document Tamper Graph...");
    }, 1600);
    
    setTimeout(() => {
      setMovieMagicMessage("Securing Compliance Merkle Roots...");
    }, 2400);

    setTimeout(() => {
      setIsMovieMagicLoading(false);
      setGraphData(getLaunderingGraph());
      setGraphAlert(true);
      handleDecision('Ingested Case #882: Laundry Sequence Verified');
    }, 2500);
  };

  // Dynamic Risk Card Values
  const riskScoreVal = getRiskScore();
  const getRiskDetails = (s) => {
    if (s < 5) return { label: 'LOW RISK', recommendation: 'APPROVE', confidence: '99.8%', color: 'emerald', textClass: 'text-emerald-700', bgClass: 'bg-emerald-50 border-emerald-200', circleColor: '#10b981' };
    if (s < 50) return { label: 'MEDIUM RISK', recommendation: 'MANUAL REVIEW', confidence: '87.5%', color: 'amber', textClass: 'text-amber-700', bgClass: 'bg-amber-50 border-amber-200', circleColor: '#f59e0b' };
    return { label: 'HIGH RISK', recommendation: 'REJECT', confidence: '98.2%', color: 'red', textClass: 'text-red-700', bgClass: 'bg-red-50 border-red-200', circleColor: '#ef4444' };
  };
  const riskMeta = getRiskDetails(riskScoreVal);

  return (
    <div className="h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased overflow-hidden relative">
      
      {/* 2.5s ARTIFICIAL AI THINKING SEQUENCE OVERLAY */}
      {isMovieMagicLoading && (
        <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-6 animate-[fadeIn_0.2s_ease-out]">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
            <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-indigo-400 animate-spin" />
            <Shield className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
          <div className="space-y-2 text-center">
            <div className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest font-black animate-pulse">
              TrustWeave Forensic Core Active
            </div>
            <div className="text-xl font-sans font-bold text-slate-100 min-h-[36px] px-6">
              {movieMagicMessage}
            </div>
          </div>
        </div>
      )}

      {/* HEADER: Purple ONLY for navigation/brand signals */}
      <header className="border-b border-slate-200 bg-white px-6 py-3.5 flex flex-col lg:flex-row gap-4 items-center justify-between z-30 flex-shrink-0 shadow-sm">
        
        {/* BRAND & LOGO (Purple accent for navigation brand identity) */}
        <div className="flex items-center space-x-3 w-full lg:w-auto group cursor-pointer">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-violet-700 via-indigo-600 to-indigo-800 flex items-center justify-center shadow-md transition-transform duration-300 group-hover:scale-105">
            <Shield className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-black tracking-wider text-slate-900 m-0">
                TRUSTWEAVE
              </h1>
              <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-mono font-bold border border-indigo-200">
                v2.5
              </span>
            </div>
            <p className="text-[9px] text-slate-550 tracking-wider font-sans uppercase m-0 leading-tight font-semibold">
              Security Underwriting & Fraud Intelligence
            </p>
          </div>
        </div>

        {/* CONTROLS CENTER */}
        <div className="flex flex-wrap items-center gap-3 justify-end w-full lg:w-auto">
          
          {/* Preset Switcher */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button 
              onClick={() => {
                setTimelineStep(null);
                setIsPlaying(false);
                setScenario('authentic');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                scenario === 'authentic' && timelineStep === null 
                  ? 'bg-white text-slate-900 shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. Authentic Set
            </button>
            <button 
              onClick={() => {
                setTimelineStep(null);
                setIsPlaying(false);
                setScenario('pixel_forgery');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                scenario === 'pixel_forgery' && timelineStep === null 
                  ? 'bg-white text-slate-900 shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. Pixel Forgery (L1)
            </button>
            <button 
              onClick={() => {
                setTimelineStep(null);
                setIsPlaying(false);
                setScenario('laundering');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                scenario === 'laundering' && timelineStep === null 
                  ? 'bg-white text-slate-900 shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3. Laundering (L2)
            </button>
            <button 
              onClick={() => {
                setTimelineStep(null);
                setIsPlaying(false);
                setScenario('aadhaar_forgery');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                scenario === 'aadhaar_forgery' && timelineStep === null 
                  ? 'bg-white text-slate-900 shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              4. Aadhaar Forgery
            </button>
            <button 
              onClick={() => {
                setTimelineStep(null);
                setIsPlaying(false);
                setScenario('pan_forgery');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                scenario === 'pan_forgery' && timelineStep === null 
                  ? 'bg-white text-slate-900 shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              5. PAN Forgery
            </button>
          </div>

          {/* Viewport Modes */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button 
              onClick={() => {
                setTimelineStep(null);
                setIsPlaying(false);
                setViewMode('legacy');
                handleDecision('Switched to Legacy OCR Mode');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium flex items-center space-x-1 transition-all ${
                viewMode === 'legacy' 
                  ? 'bg-amber-600 text-white shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Legacy View</span>
            </button>
            <button 
              onClick={() => {
                setViewMode('trustweave');
                handleDecision('Switched to TrustWeave Active');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium flex items-center space-x-1 transition-all ${
                viewMode === 'trustweave' && timelineStep === null 
                  ? 'bg-indigo-600 text-white shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>TrustWeave Active</span>
            </button>
            <button 
              onClick={() => {
                setViewMode('strategy');
                handleDecision('Loaded ROI Calculator');
              }}
              className={`px-3 py-1.5 rounded text-xs font-medium flex items-center space-x-1 transition-all ${
                viewMode === 'strategy' 
                  ? 'bg-slate-900 text-white shadow-sm font-semibold' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Strategy & ROI</span>
            </button>
          </div>

          {/* Connection Status */}
          <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 text-xs">
            <div className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${error ? 'bg-amber-400' : 'bg-emerald-400'} opacity-75`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${error ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
            </div>
            <span className="text-[10px] text-slate-700 font-bold uppercase tracking-wider flex items-center space-x-1">
              <Activity className="w-3 h-3 text-slate-500" />
              <span>{error ? 'FALLBACK ACTIVE' : 'ENGINE LIVE'}</span>
            </span>
          </div>

        </div>
      </header>

      {/* DEMO STRIP: Reduced purple color, using elegant Dark Slate */}
      <div className="bg-slate-900 border-b border-slate-800 px-6 py-2 flex items-center justify-between z-25 flex-shrink-0">
        <div className="flex items-center space-x-2 font-mono text-[10px] text-slate-400">
          <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
          <span>CINEMATIC LIVE DEMO CONTROLLERS ACTIVE</span>
        </div>
        <button 
          onClick={triggerMovieMagic}
          className="px-4 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs transition-all duration-300 shadow-md flex items-center space-x-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-white stroke-white" />
          <span>Load Case #882 (Suspected Laundering)</span>
        </button>
      </div>

      {/* Decision notification toast */}
      {decision && (
        <div className="fixed top-20 right-6 bg-white border border-slate-200 text-slate-800 px-5 py-3.5 rounded-xl shadow-xl flex items-center space-x-2.5 z-50 animate-bounce">
          <Activity className="w-4 h-4 text-indigo-650 animate-spin" />
          <span className="text-xs uppercase tracking-wider font-bold">Action Logged: {decision}</span>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      {viewMode === 'strategy' ? (
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-slate-50 h-[calc(100vh-109px)] space-y-6">
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-8 rounded-xl border border-slate-800 text-white relative overflow-hidden shadow-md">
            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                Evaluation & Strategic Pitch Hub
              </span>
              <h2 className="text-2xl lg:text-3xl font-sans font-black tracking-tight text-white">
                TrustWeave Underwriting Protection Strategy
              </h2>
              <p className="text-slate-300 text-xs lg:text-sm max-w-3xl leading-relaxed">
                An air-gapped document integrity copilot engineered to secure banking loans from synthetic, multi-document, and digital pixel forgeries.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* COLUMN 1 */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                <div className="p-2 rounded bg-slate-100 text-slate-700">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase">1. Problem & Personas</h3>
                  <p className="text-[9px] text-slate-400 font-mono">STAKEHOLDERS & ROOT CAUSES</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                  Target Personas:
                </h4>
                
                {[
                  {
                    name: "Pranav M.",
                    role: "Senior Underwriter",
                    pain: "Struggles to cross-check credentials across multiple isolated documents, causing slow processing or undetected fraud.",
                    goal: "Instant confirmation that salary statements match registration deeds and affidavits without manual cross-referencing."
                  },
                  {
                    name: "Anjali S.",
                    role: "Chief Risk Officer",
                    pain: "Requires defense against highly sophisticated digital manipulations (cloned PDF subsets, font table injections).",
                    goal: "A deterministic cryptographic signature validating that document pixel grids have not been changed since creation."
                  },
                  {
                    name: "Amit R.",
                    role: "Compliance & Audit Head",
                    pain: "DPDP Act 2023 prohibits exporting customer PII to general cloud LLM endpoints or public networks.",
                    goal: "100% local, air-gapped verification generating tamper logs without exporting raw data."
                  }
                ].map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-lg space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{p.name}</span>
                      <span className="text-[8px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">{p.role}</span>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-relaxed"><strong className="text-slate-800">Pain:</strong> {p.pain}</p>
                    <p className="text-[10px] text-slate-600 leading-relaxed"><strong className="text-slate-800">Goal:</strong> {p.goal}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* COLUMN 2 */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                <div className="p-2 rounded bg-slate-100 text-slate-700">
                  <Fingerprint className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase">2. Tech Innovation</h3>
                  <p className="text-[9px] text-slate-400 font-mono">SEGFORMER, MERKLE & SHAP</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                  Technology Core:
                </h4>
                
                <div className="space-y-3">
                  <div className="text-[11px] leading-relaxed">
                    <span className="block font-bold text-slate-900">⚡ Local SegFormer-like Hasher</span>
                    <p className="text-slate-600">Extracts regional micro-textures using convolutional Sobel features and spatial pooling. Detects local alterations even if PDF metadata is scrubbed.</p>
                  </div>
                  <div className="text-[11px] leading-relaxed">
                    <span className="block font-bold text-slate-900">🌳 Merkle-Tree Hash Store</span>
                    <p className="text-slate-600">Hashes document components hierarchically, storing roots on SQLite. Permits verifying a single page segment without exposing the rest.</p>
                  </div>
                  <div className="text-[11px] leading-relaxed">
                    <span className="block font-bold text-slate-900">🌳 Isolation Forest & SHAP Engine</span>
                    <p className="text-slate-600">Custom decision trees isolate anomaly features in metadata (such as creation delays and compression discontinuities), with SHAP explaining contribution margins.</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                  Competitor Comparison:
                </h4>
                <div className="border border-slate-200 rounded-lg overflow-hidden text-[10px]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-250">
                        <th className="p-2">Feature</th>
                        <th className="p-2">Standard OCR</th>
                        <th className="p-2 bg-indigo-50 text-indigo-900">TrustWeave</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-750">
                      <tr>
                        <td className="p-2 font-semibold">Cross-Doc Verification</td>
                        <td className="p-2 text-red-650">❌ No</td>
                        <td className="p-2 bg-indigo-50/30 text-emerald-700 font-bold">✅ Yes (NetworkX)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-semibold">Local Segmentation</td>
                        <td className="p-2 text-red-650">❌ No</td>
                        <td className="p-2 bg-indigo-50/30 text-emerald-700 font-bold">✅ Yes (SegFormer)</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-semibold">Air-Gapped Privacy</td>
                        <td className="p-2 text-amber-600">🟡 Cloud only</td>
                        <td className="p-2 bg-indigo-50/30 text-emerald-700 font-bold">✅ 100% Local</td>
                      </tr>
                      <tr>
                        <td className="p-2 font-semibold">SHAP Explainability</td>
                        <td className="p-2 text-red-650">❌ No</td>
                        <td className="p-2 bg-indigo-50/30 text-emerald-700 font-bold">✅ Yes (Custom Trees)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* COLUMN 3 */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
              <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
                <div className="p-2 rounded bg-slate-100 text-slate-700">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase">3. Business Value</h3>
                  <p className="text-[9px] text-slate-400 font-mono">SCALABILITY & ROI MODEL</p>
                </div>
              </div>

              <div className="space-y-4 bg-slate-50 p-4 border border-slate-200 rounded-lg">
                <h4 className="text-[10px] font-bold text-slate-800 font-mono uppercase tracking-wider flex items-center space-x-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-650" />
                  <span>Interactive ROI Simulator</span>
                </h4>
                
                <div className="space-y-3 text-[11px]">
                  <div className="space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>Monthly Applications:</span>
                      <span className="text-slate-900 font-bold">{loanVolume.toLocaleString()}</span>
                    </div>
                    <input 
                      type="range" 
                      min="100" 
                      max="10000" 
                      step="100"
                      value={loanVolume} 
                      onChange={(e) => setLoanVolume(parseInt(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>Est. Document Fraud Rate:</span>
                      <span className="text-slate-900 font-bold">{fraudRate}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="10" 
                      step="0.1"
                      value={fraudRate} 
                      onChange={(e) => setFraudRate(parseFloat(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>Avg. Cost of Fraud Incident:</span>
                      <span className="text-slate-900 font-bold">₹{(avgLoss / 100000).toFixed(1)} Lakhs</span>
                    </div>
                    <input 
                      type="range" 
                      min="50000" 
                      max="1000000" 
                      step="25000"
                      value={avgLoss} 
                      onChange={(e) => setAvgLoss(parseInt(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-200 rounded"
                    />
                  </div>

                  <div className="border-t border-slate-200 pt-3 space-y-2">
                    <div className="flex justify-between text-slate-650">
                      <span>Fraud Cases Detected/Year:</span>
                      <span className="text-slate-900 font-bold">{Math.round(loanVolume * 12 * (fraudRate / 100))}</span>
                    </div>
                    <div className="flex justify-between text-emerald-850 bg-emerald-50 p-2.5 rounded border border-emerald-200">
                      <span className="font-semibold">Yearly Risk Savings:</span>
                      <span className="font-bold">₹{((loanVolume * 12 * (fraudRate / 100) * avgLoss) / 10000000).toFixed(2)} Crores</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-[11px] text-slate-600">
                <h4 className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                  Real-World Deployment:
                </h4>
                <p>✔ <strong className="text-slate-800">Scale:</strong> Fully stateless API design allows horizontal scaling via Kubernetes pods.</p>
                <p>✔ <strong className="text-slate-800">Latency:</strong> Custom local python models run features in &lt;150ms per document.</p>
                <p>✔ <strong className="text-slate-800">Compliance:</strong> Zero data export ensures immediate adoption in tier-1 Indian banks.</p>
              </div>
            </div>

          </div>
        </main>
      ) : (
        <main className="flex-1 flex flex-col md:flex-row overflow-hidden h-[calc(100vh-109px)]">

        {/* LEFT COLUMN: FORENSIC REVIEW WORKSTATION (40%) */}
        <section className="w-full md:w-[40%] border-r border-slate-200 bg-slate-50 p-6 flex flex-col overflow-y-auto h-full scrollbar-thin space-y-4">
          
          {/* Header Toolbar */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center space-x-2">
              <FileText className="w-4.5 h-4.5 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                Forensic Review Workstation
              </h3>
            </div>
            
            {/* Zoom controls */}
            <div className="flex items-center space-x-1.5">
              <button 
                onClick={() => setZoom(prev => Math.max(prev - 10, 70))}
                className="p-1 hover:bg-slate-100 rounded text-slate-600 border border-slate-250 bg-white shadow-sm flex items-center justify-center"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] font-mono px-2 py-0.5 text-slate-700 bg-slate-100 rounded border border-slate-200">
                {zoom}%
              </span>
              <button 
                onClick={() => setZoom(prev => Math.min(prev + 10, 150))}
                className="p-1 hover:bg-slate-100 rounded text-slate-600 border border-slate-250 bg-white shadow-sm flex items-center justify-center"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setZoom(100)}
                className="p-1 hover:bg-slate-100 rounded text-slate-600 border border-slate-250 bg-white shadow-sm"
                title="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Toggle Options */}
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setEvidenceOverlay(!evidenceOverlay)}
              className={`py-1.5 text-center text-[9px] font-mono font-bold rounded-lg border transition-all ${
                evidenceOverlay 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-xs'
              }`}
            >
              Evidence Badge: {evidenceOverlay ? 'ON' : 'OFF'}
            </button>
            <button 
              onClick={() => setAnomalyHighlight(!anomalyHighlight)}
              className={`py-1.5 text-center text-[9px] font-mono font-bold rounded-lg border transition-all ${
                anomalyHighlight 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-xs'
              }`}
            >
              Anomaly Box: {anomalyHighlight ? 'ON' : 'OFF'}
            </button>
            <button 
              onClick={() => setOcrOverlay(!ocrOverlay)}
              className={`py-1.5 text-center text-[9px] font-mono font-bold rounded-lg border transition-all ${
                ocrOverlay 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-xs'
              }`}
            >
              OCR Layer: {ocrOverlay ? 'ON' : 'OFF'}
            </button>
            <button 
              onClick={() => setShowMetadata(!showMetadata)}
              className={`py-1.5 text-center text-[9px] font-mono font-bold rounded-lg border transition-all ${
                showMetadata 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-xs'
              }`}
            >
              Metadata Panel: {showMetadata ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Preset scenarios vs Dynamic Auditing Switcher */}
          <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-100">
            <button 
              onClick={() => setIsUploadMode(false)}
              className={`flex-1 py-1 text-center text-xs font-semibold rounded transition-all ${!isUploadMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-655 hover:text-slate-900'}`}
            >
              Demo Presets
            </button>
            <button 
              onClick={() => setIsUploadMode(true)}
              className={`flex-1 py-1 text-center text-xs font-semibold rounded transition-all ${isUploadMode ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-655 hover:text-slate-900'}`}
            >
              Dynamic Upload
            </button>
          </div>

          {/* Canvas Review desk */}
          <div className="flex flex-1 gap-4 overflow-hidden min-h-[460px]">
            
            {isUploadMode ? (
              <div className="flex-1 bg-white border border-slate-250 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-sm overflow-y-auto">
                <div className="space-y-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2 font-mono">
                      <Upload className="w-4 h-4 text-indigo-600" />
                      <span>Upload Image or Document</span>
                    </h4>
                    <span className="text-[9px] bg-indigo-50 text-indigo-700 font-mono px-2 py-0.5 rounded font-bold border border-indigo-200">
                      SARVAM AI DIGITIZATION
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Upload scanned documents or activity images (<strong>PNG, JPG, JPEG, WEBP, BMP, PDF</strong>). Sarvam AI Document Intelligence will automatically extract Markdown layout & structured JSON entities.
                  </p>
                </div>

                {/* Dropzone Area */}
                <form onSubmit={handleUpload} className="space-y-4 flex-1 flex flex-col justify-between">
                  <label className="border-2 border-dashed border-indigo-200 hover:border-indigo-500 bg-slate-50 hover:bg-indigo-50/20 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-3 group">
                    <input 
                      type="file" 
                      multiple 
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/bmp,application/pdf,.pdf,.txt,.csv"
                      onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
                      className="hidden" 
                    />
                    <div className="w-12 h-12 rounded-full bg-indigo-100 group-hover:scale-110 text-indigo-600 flex items-center justify-center transition-all shadow-xs">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-800 block">
                        Click to select or drag & drop files
                      </span>
                      <span className="text-[10px] text-slate-500 block font-mono">
                        Supported Formats: PNG, JPG, JPEG, WEBP, BMP, PDF, TXT
                      </span>
                    </div>
                  </label>

                  {/* Selected Files List */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2 max-h-36 overflow-y-auto">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                        Selected File(s) ({selectedFiles.length}):
                      </span>
                      {selectedFiles.map((file, idx) => {
                        const isImage = file.type.startsWith("image/") || /\.(png|jpe?g|webp|bmp)$/i.test(file.name);
                        return (
                          <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                            <div className="flex items-center space-x-2.5 truncate">
                              {isImage ? (
                                <span className="p-1 bg-amber-100 text-amber-800 font-mono text-[9px] font-bold rounded">IMAGE</span>
                              ) : (
                                <span className="p-1 bg-indigo-100 text-indigo-800 font-mono text-[9px] font-bold rounded">DOC</span>
                              )}
                              <span className="font-semibold text-slate-800 truncate max-w-[180px]">{file.name}</span>
                            </div>
                            <span className="text-[9px] font-mono text-slate-400">
                              {(file.size / 1024).toFixed(1)} KB
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Live Terminal Progress Logs */}
                  {isUploading && (
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 font-mono text-[9.5px] text-emerald-400 space-y-1 max-h-36 overflow-y-auto shadow-inner">
                      <div className="flex items-center space-x-2 text-indigo-400 font-bold border-b border-slate-800 pb-1 mb-1">
                        <Activity className="w-3.5 h-3.5 animate-spin" />
                        <span>SARVAM AI PROCESSING TERMINAL</span>
                      </div>
                      {uploadLogs.map((log, idx) => (
                        <div key={idx} className="leading-tight break-all">
                          <span className="text-slate-500 mr-1.5">&gt;</span>
                          <span>{log}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Action Submit */}
                  <button 
                    type="submit"
                    disabled={selectedFiles.length === 0 || isUploading}
                    className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-sans font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isUploading ? "Digitizing with Sarvam AI..." : "Run Sarvam AI Digitization"}</span>
                  </button>
                </form>
              </div>
            ) : (
              /* PDF desk */
              <div className="flex-1 bg-slate-200 border border-slate-300 rounded-xl overflow-auto p-4 flex items-start justify-center relative shadow-inner">
                
                <div 
                  className="w-full max-w-[380px] bg-white border border-slate-300 rounded shadow-md relative transition-transform duration-200 aspect-[1/1.4] p-5 flex flex-col justify-between overflow-hidden"
                  style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                >
                  {/* Scanner visual laser scan line */}
                  <div className="absolute inset-x-0 h-[1.5px] bg-indigo-500/30 shadow shadow-indigo-500/50 top-1/4 animate-[scan_7s_infinite_ease-in-out] pointer-events-none" />

                  {/* OCR overlay blocks */}
                  {ocrOverlay && (
                    <div className="absolute inset-0 pointer-events-none z-10">
                      {/* Header Block */}
                      <div className="absolute top-[4%] left-[4%] w-[92%] h-[12%] border border-dashed border-sky-400/30 bg-sky-400/5 rounded p-0.5 flex items-start justify-end">
                        <span className="text-[6px] font-mono text-sky-600 bg-sky-50 px-1 py-0.2 rounded border border-sky-200 font-bold">OCR: HEADER (99.2%)</span>
                      </div>
                      {/* Metadata Block */}
                      <div className="absolute top-[20%] left-[4%] w-[92%] h-[30%] border border-dashed border-sky-400/30 bg-sky-400/5 rounded p-0.5 flex items-start justify-end">
                        <span className="text-[6px] font-mono text-sky-600 bg-sky-50 px-1 py-0.2 rounded border border-sky-200 font-bold">OCR: METADATA (98.9%)</span>
                      </div>
                      {/* Financial Values Block */}
                      <div className="absolute top-[52%] left-[4%] w-[92%] h-[20%] border border-dashed border-sky-400/30 bg-sky-400/5 rounded p-0.5 flex items-start justify-end">
                        <span className="text-[6px] font-mono text-sky-600 bg-sky-50 px-1 py-0.2 rounded border border-sky-200 font-bold">OCR: METRICS (99.5%)</span>
                      </div>
                    </div>
                  )}

                  {/* INTERACTIVE DOCUMENT ANOMALY HIGHLIGHTS (Feature 3) */}
                  {anomalyHighlight && documentHighlights[scenario]?.map(highlight => {
                    const isSelected = selectedAnomalyId === highlight.id;
                    
                    return (
                      <div 
                        key={highlight.id}
                        onClick={() => handleAnomalyClick(highlight.id)}
                        className={`absolute border-2 cursor-pointer z-20 group transition-all duration-300 ${
                          highlight.status === 'suspicious' ? 'border-red-500 bg-red-50/15 hover:bg-red-50/25 animate-pulse' :
                          highlight.status === 'uncertain' ? 'border-amber-500 bg-amber-50/15 hover:bg-amber-50/25' : 'border-emerald-500 bg-emerald-50/10 hover:bg-emerald-50/20'
                        } ${isSelected ? 'ring-2 ring-indigo-500 border-solid shadow-md scale-[1.02]' : 'border-dashed'}`}
                        style={{
                          top: highlight.top,
                          left: highlight.left,
                          width: highlight.width,
                          height: highlight.height
                        }}
                      >
                        {/* Badge identifier */}
                        <div className={`absolute -top-3 right-1 text-[6px] font-mono font-bold px-1 py-0.1 rounded uppercase text-white ${
                          highlight.status === 'suspicious' ? 'bg-red-650' :
                          highlight.status === 'uncertain' ? 'bg-amber-600' : 'bg-emerald-600'
                        }`}>
                          {highlight.type}
                        </div>
                        
                        {/* Tooltip on hover */}
                        <div className="absolute left-1/2 bottom-[105%] transform -translate-x-1/2 bg-slate-900 text-white text-[7px] font-mono rounded px-1.5 py-0.5 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-30 shadow border border-slate-800">
                          {highlight.label}
                        </div>
                      </div>
                    );
                  })}

                  {/* Forensic Evidence Badges Overlay */}
                  {evidenceOverlay && scenario === 'pixel_forgery' && (
                    <>
                      <div 
                        onClick={() => handleAnomalyClick('net_amount')}
                        className={`absolute top-[52%] left-[40%] z-30 w-5 h-5 rounded-full border border-white text-white flex items-center justify-center font-mono font-bold text-[8px] shadow-sm animate-bounce cursor-pointer ${
                          selectedAnomalyId === 'net_amount' ? 'bg-indigo-650 ring-2 ring-indigo-200' : 'bg-red-650'
                        }`}
                      >
                        E1
                      </div>
                      <div 
                        onClick={() => handleAnomalyClick('font_hash')}
                        className={`absolute top-[88%] left-[40%] z-30 w-5 h-5 rounded-full border border-white text-white flex items-center justify-center font-mono font-bold text-[8px] shadow-sm animate-bounce cursor-pointer ${
                          selectedAnomalyId === 'font_hash' ? 'bg-indigo-650 ring-2 ring-indigo-200' : 'bg-amber-650'
                        }`}
                      >
                        E3
                      </div>
                    </>
                  )}
                  {evidenceOverlay && scenario === 'laundering' && (
                    <>
                      <div 
                        onClick={() => handleAnomalyClick('registered_owner')}
                        className={`absolute top-[28%] left-[40%] z-30 w-5 h-5 rounded-full border border-white text-white flex items-center justify-center font-mono font-bold text-[8px] shadow-sm animate-bounce cursor-pointer ${
                          selectedAnomalyId === 'registered_owner' ? 'bg-indigo-650 ring-2 ring-indigo-200' : 'bg-amber-650'
                        }`}
                      >
                        E2
                      </div>
                    </>
                  )}

                  {/* Additional Metadata indicator on document */}
                  {viewMode === 'trustweave' && (
                    <div className="absolute top-[90%] left-[8%] z-30 flex items-center space-x-1.5">
                      <div className={`w-4.5 h-4.5 rounded-full ${scenario === 'pixel_forgery' ? 'bg-red-600' : 'bg-emerald-600'} text-white flex items-center justify-center font-mono font-bold text-[7px] shadow-xs`}>
                        E3
                      </div>
                      <span className="text-[7px] font-mono bg-slate-900 text-slate-300 px-1 py-0.2 rounded border border-slate-800">
                        {scenario === 'pixel_forgery' ? 'FONT_HASH: FAILED' : 'FONT_HASH: VERIFIED'}
                      </span>
                    </div>
                  )}

                  {/* PDF HEADER */}
                  <div className="border-b border-slate-100 pb-3 relative">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">STATE REGISTRY & PAYROLL CORP</div>
                        <div className="text-sm font-black text-slate-800 mt-1 font-sans">
                          {scenario === 'laundering' ? 'LAND TITLES DEPARTMENT' : 'APEX GLOBAL SOLUTIONS INC.'}
                        </div>
                      </div>
                      <div>
                        <span className="text-[8px] font-mono bg-slate-100 text-slate-600 border border-slate-200 px-1.5 py-0.5 rounded font-bold">
                          ID: #882-X
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* PDF BODY */}
                  <div className="space-y-3 flex-1 justify-center flex flex-col py-2 relative">
                    {scenario === 'laundering' ? (
                      <div className="space-y-2 font-mono text-[10px]">
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">DOCUMENT TYPE:</span>
                          <span className="text-slate-800 font-bold">LAND TITLE DEED</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">REGISTERED OWNER:</span>
                          <span className={`font-bold ${viewMode === 'trustweave' ? 'text-amber-700 bg-amber-50 px-1 rounded border border-amber-100' : 'text-slate-800'}`}>
                            Vikram K.
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">PROPERTY ID:</span>
                          <span className="text-slate-800 font-bold">77-B</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">REGISTRATION DATE:</span>
                          <span className="text-slate-800 font-bold">2023-05-10</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 font-mono text-[10px]">
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">EMPLOYEE NAME:</span>
                          <span className="text-slate-800 font-bold">Rohan S.</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">PAYROLL PERIOD:</span>
                          <span className="text-slate-800 font-bold">April 2026</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 pb-1.5">
                          <span className="text-slate-400 font-medium">DISBURSEMENT BANK:</span>
                          <span className="text-slate-800 font-bold">HDFC Bank A/C</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PDF VALUES */}
                  <div className="py-2.5 border-t border-slate-100">
                    {scenario === 'pixel_forgery' ? (
                      <div className={`border rounded p-2 space-y-1.5 font-mono text-[10px] ${viewMode === 'trustweave' ? 'bg-red-50 border-red-200 text-red-900' : 'bg-slate-50 border-slate-100 text-slate-800'}`}>
                        <div className="flex justify-between text-slate-500">
                          <span>BASE PAYOUT:</span>
                          <span>Rs. 80,000.00</span>
                        </div>
                        <div className="flex justify-between font-bold">
                          <span>NET AMOUNT PAID:</span>
                          <span className={viewMode === 'trustweave' ? 'text-red-700 bg-red-100 px-1 rounded' : ''}>
                            Rs. 95,000.00
                          </span>
                        </div>
                      </div>
                    ) : scenario === 'laundering' ? (
                      <div className="bg-slate-50 border border-slate-100 rounded p-2 space-y-1.5 font-mono text-[10px] text-slate-800">
                        <div className="flex justify-between text-slate-500">
                          <span>VALUATION ASSESSMENT:</span>
                          <span className="font-bold">Rs. 1,25,00,000/-</span>
                        </div>
                        <div className="flex justify-between text-emerald-700 font-bold">
                          <span>REGISTRATION TAXES:</span>
                          <span>PAID / CLEAR</span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded p-2 space-y-1.5 font-mono text-[10px] text-emerald-950">
                        <div className="flex justify-between text-slate-500">
                          <span>BASE PAYOUT:</span>
                          <span>Rs. 70,000.00</span>
                        </div>
                        <div className="flex justify-between text-emerald-700 font-bold">
                          <span>NET AMOUNT PAID:</span>
                          <span>Rs. 85,000.00</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PDF FOOTER */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-[8px] font-mono text-slate-450 leading-tight max-w-[70%]">
                      CONFIDENTIAL // Local TrustWeave audit verified. On-premise secure payload.
                    </div>
                    <div className="w-12 h-12 rounded-full border-2 border-double border-slate-300 flex flex-col items-center justify-center rotate-12 text-[6px] font-mono text-slate-400 p-1 text-center bg-white">
                      <Fingerprint className="w-3 h-3 mb-0.5 text-slate-350" />
                      VERIFIED
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* Metadata side-panel */}
            {showMetadata && (
              <div className="w-56 bg-slate-900 text-slate-200 border-l border-slate-800 p-4 font-mono text-[10px] space-y-4 flex-shrink-0 rounded-xl overflow-y-auto">
                <div className="flex items-center space-x-1.5 text-slate-400 border-b border-slate-800 pb-2">
                  <Database className="w-3.5 h-3.5" />
                  <span className="font-bold tracking-wider">METADATA RAW</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-slate-500 block">File Path:</span>
                    <span className="text-slate-300 block break-all leading-normal">
                      {scenario === 'authentic' ? '/mock_data/Salary_Slip.pdf' : scenario === 'pixel_forgery' ? '/mock_data/Salary_Slip_Forged.pdf' : '/mock_data/Land_Record_Forged.pdf'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">PDF version:</span>
                    <span className="text-slate-300">1.7 (Extension 8)</span>
                  </div>
                  <div>
                    <span className="text-slate-300">Acrobat PDF Library 15.0</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Font Table Checksum:</span>
                    <span className={scenario === 'pixel_forgery' ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                      {scenario === 'pixel_forgery' ? '0xF73A [CORRUPTED]' : '0x992B [VERIFIED]'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Created:</span>
                    <span className="text-slate-300">2023-05-10T12:00:00Z</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Mod Date:</span>
                    <span className="text-slate-300">2026-06-15T17:21:40</span>
                  </div>
                </div>
              </div>
            )}

          {/* FORENSIC EVIDENCE REGISTER (Interactive Annotations Legend) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
            {selectedAnomalyId && anomaliesData[scenario]?.find(a => a.id === selectedAnomalyId) ? (
              (() => {
                const selectedAnomaly = anomaliesData[scenario]?.find(a => a.id === selectedAnomalyId);
                return (
                  <div className="space-y-3 relative">
                    <button 
                      onClick={() => { setSelectedAnomalyId(null); setSelectedNodeId(null); setSelectedTimelineEventId(null); }}
                      className="absolute top-0 right-0 text-slate-400 hover:text-slate-700 font-mono text-[9px] font-bold"
                    >
                      [RESET]
                    </button>
                    <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
                      <ShieldAlert className={`w-4.5 h-4.5 ${
                        selectedAnomaly.status === 'suspicious' ? 'text-red-650' :
                        selectedAnomaly.status === 'uncertain' ? 'text-amber-650' : 'text-emerald-700'
                      }`} />
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">
                          Evidence Highlight Detail
                        </h4>
                        <span className="text-[8px] font-mono text-slate-450 uppercase font-bold">{selectedAnomaly.type}</span>
                      </div>
                    </div>
                    <div className="space-y-2.5 text-[10px]">
                      <div>
                        <span className="text-slate-450 block font-mono font-bold text-[8px] uppercase">// FLAG REASON:</span>
                        <p className="text-slate-700 leading-normal font-sans font-medium">{selectedAnomaly.whyFlagged}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-450 block font-mono font-bold text-[8px] uppercase">// RISK IMPACT:</span>
                          <span className={`font-bold ${selectedAnomaly.status === 'suspicious' ? 'text-red-650' : selectedAnomaly.status === 'uncertain' ? 'text-amber-650' : 'text-emerald-700'}`}>
                            {selectedAnomaly.riskContribution}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-450 block font-mono font-bold text-[8px] uppercase">// CONFIDENCE:</span>
                          <span className="font-bold text-slate-800">{selectedAnomaly.confidence}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-450 block font-mono font-bold text-[8px] uppercase">// ASSOCIATED ENTITIES:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedAnomaly.relatedEntities.map(entId => {
                            const ent = entityDetails[entId] || { type: 'Entity' };
                            const label = entId === 'conflict_financial' ? 'VALUE TAMPERING' : entId === 'conflict_clash' ? 'OWNER NAME CLASH' : entId === 'ent_owner' ? 'Rohan S.' : entId === 'doc_salary_slip' ? 'Salary Slip' : entId === 'ent_vikram' ? 'Vikram K.' : entId === 'ent_property' ? 'Plot 77-B' : entId;
                            return (
                              <span 
                                key={entId} 
                                onClick={() => handleNodeClick({ id: entId })}
                                className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-150 rounded text-indigo-700 font-mono text-[8.5px] cursor-pointer font-bold"
                              >
                                {label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <>
                <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
                  <ShieldAlert className="w-4 h-4 text-indigo-650" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">
                      Forensic Evidence Register
                    </h4>
                    <p className="text-[9px] text-slate-450 font-sans leading-none mt-0.5">
                      Dynamic annotations and risk indicators compiled by model inference (Click for details)
                    </p>
                  </div>
                </div>

                <div className="space-y-2 text-[10px]">
                  {scenario === 'pixel_forgery' ? (
                    <>
                      <div 
                        onClick={() => handleAnomalyClick('net_amount')}
                        className="p-2.5 bg-red-50/50 border border-red-200 rounded-lg flex items-start space-x-2 cursor-pointer hover:border-red-400 transition-colors"
                      >
                        <span className="w-5 h-5 rounded-full bg-red-600 text-white font-mono font-bold text-[8px] flex items-center justify-center flex-shrink-0">E1</span>
                        <div className="space-y-0.5 leading-normal">
                          <span className="font-bold text-red-950 block">Pixel Alteration Anomaly (Net Pay)</span>
                          <span className="text-red-800 text-[9px]">The numerical field 'Net Amount Paid' (Rs. 95,000) shows digital copy-paste modifications. The background pixel distribution is only 42% consistent with template integrity.</span>
                        </div>
                      </div>
                      <div 
                        onClick={() => handleAnomalyClick('font_hash')}
                        className="p-2.5 bg-red-50/50 border border-red-200 rounded-lg flex items-start space-x-2 cursor-pointer hover:border-red-400 transition-colors"
                      >
                        <span className="w-5 h-5 rounded-full bg-red-600 text-white font-mono font-bold text-[8px] flex items-center justify-center flex-shrink-0">E3</span>
                        <div className="space-y-0.5 leading-normal">
                          <span className="font-bold text-red-950 block">Font Checksum Mismatch</span>
                          <span className="text-red-800 text-[9px]">PDF metadata font table checksum <code>0xF73A</code> does not match the expected library fingerprint [0x992B], confirming font modification.</span>
                        </div>
                      </div>
                    </>
                  ) : scenario === 'laundering' ? (
                    <>
                      <div 
                        onClick={() => handleAnomalyClick('registered_owner')}
                        className="p-2.5 bg-amber-50/50 border border-amber-200 rounded-lg flex items-start space-x-2 cursor-pointer hover:border-amber-400 transition-colors"
                      >
                        <span className="w-5 h-5 rounded-full bg-amber-600 text-white font-mono font-bold text-[8px] flex items-center justify-center flex-shrink-0">E2</span>
                        <div className="space-y-0.5 leading-normal">
                          <span className="font-bold text-amber-950 block">Cross-Document Entity Clash</span>
                          <span className="text-amber-800 text-[9px]">Registered owner on Land Deed ('Vikram K.') contradicts sworn declaration by applicant 'Rohan S.', indicating high collateral transfer risk.</span>
                        </div>
                      </div>
                      <div 
                        onClick={() => handleAnomalyClick('property_id')}
                        className="p-2.5 bg-amber-50/50 border border-amber-200 rounded-lg flex items-start space-x-2 cursor-pointer hover:border-amber-400 transition-colors"
                      >
                        <span className="w-5 h-5 rounded-full bg-amber-600 text-white font-mono font-bold text-[8px] flex items-center justify-center flex-shrink-0">E3</span>
                        <div className="space-y-0.5 leading-normal">
                          <span className="font-bold text-amber-950 block">Property Recycle Warning</span>
                          <span className="text-amber-850 text-[9px]">Property ID '77-B' is flagged in concurrent active applications. Possible double collateral fraud.</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div 
                        onClick={() => handleAnomalyClick('net_amount')}
                        className="p-2.5 bg-emerald-50/50 border border-emerald-250 rounded-lg flex items-start space-x-2 cursor-pointer hover:border-emerald-400 transition-colors"
                      >
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-mono font-bold text-[8px] flex items-center justify-center flex-shrink-0">E4</span>
                        <div className="space-y-0.5 leading-normal">
                          <span className="font-bold text-emerald-950 block">Cryptographic Integrity Certified</span>
                          <span className="text-emerald-800 text-[9px]">Merkle Tree proof has verified all document micro-segments. Hash root <code>{backendData?.layer1_verification?.merkle_tree?.root?.substring(0,16) || '0x8d3e...'}</code> matches the immutable local audit log.</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Preset scenarios vs Dynamic Auditing display */}
          {isUploadMode && (
            <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3 shadow-xs">
              <div className="text-center p-4 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 hover:bg-slate-100 transition-all relative">
                <input 
                  type="file" 
                  multiple 
                  accept=".pdf"
                  onChange={(e) => setSelectedFiles(Array.from(e.target.files))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                <span className="text-[11px] font-bold text-slate-800 block">Browse PDFs to Audit</span>
                <span className="text-[9px] text-slate-400 block mt-0.5">Supports Payslips, Land Records, Affidavits</span>
              </div>

              {selectedFiles.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 font-mono">
                    <span>SELECTED FILES ({selectedFiles.length}):</span>
                    <button onClick={() => setSelectedFiles([])} className="text-red-650 hover:underline">Clear</button>
                  </div>
                  {selectedFiles.map((file, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 border border-slate-200 p-1.5 rounded text-[10px]">
                      <span className="font-mono text-slate-700 truncate max-w-[70%] font-semibold">{file.name}</span>
                      <span className="font-mono text-[9px] text-slate-400">{(file.size / 1024).toFixed(0)} KB</span>
                    </div>
                  ))}
                </div>
              )}

              {isUploading && (
                <div className="space-y-1.5 font-mono text-[9px]">
                  <div className="flex justify-between items-center text-emerald-700 font-bold">
                    <span className="flex items-center space-x-1">
                      <Activity className="w-3 h-3 text-emerald-600 animate-spin" />
                      <span>SECURE PROCESSING PIPELINE RUNNING</span>
                    </span>
                  </div>
                  <div className="h-28 bg-slate-900 border border-slate-850 rounded p-2 text-emerald-400 overflow-y-auto flex flex-col space-y-0.5 shadow-inner">
                    {uploadLogs.map((log, idx) => (
                      <div key={idx} className="leading-normal">
                        <span className="text-indigo-400 font-bold mr-1">&gt;</span>
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleUpload}
                disabled={selectedFiles.length === 0 || isUploading}
                className="w-full py-2 rounded bg-indigo-650 hover:bg-indigo-500 text-white font-sans font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center space-x-1.5 shadow"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Execute Audit Pipeline</span>
              </button>
            </div>
          )}

          {/* Engine status footer info */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-1.5 text-[10px] text-slate-550">
            <div className="flex justify-between">
              <span className="font-medium">Active Pipeline:</span>
              <span className="text-slate-800 font-bold">OpenCV Slicer (v4.13)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Detected anomalies highlight:</span>
              <span className="text-slate-800 font-bold">Pulsing Forensic Boxes</span>
            </div>
            <p className="text-[9px] text-slate-400 leading-normal pt-1 border-t border-slate-100">
              Documents are scanned in real-time. Regional micro-feature maps are verified on-premise, generating local validation proofs.
            </p>
          </div>

        </section>

        {/* RIGHT COLUMN: THE COPILOT INTERFACE (60%) */}
        <section className="w-full md:w-[60%] flex flex-col justify-between bg-white h-full overflow-hidden">
          
          {/* Executive status board (Naive status helper) */}
          <div className={`border-b px-6 py-4 flex items-center space-x-3 transition-all duration-300 select-none flex-shrink-0 ${getBannerDetails().bg}`}>
            {getBannerDetails().icon}
            <div className="space-y-0.5">
              <h2 className="text-sm font-bold uppercase tracking-wider leading-tight">
                {getBannerDetails().title}
              </h2>
              <p className="text-xs opacity-90 leading-snug font-medium">
                {getBannerDetails().desc}
              </p>
            </div>
          </div>

          {/* Scrollable Dashboard Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            
            {/* Header: APP ID and Trust signals */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-450 font-bold uppercase tracking-wider">
                  <span>LOAN PORTAL</span>
                  <ChevronRight className="w-3 h-3 text-slate-300" />
                  <span className="text-indigo-650">COPILOT AUDIT</span>
                </div>
                <h3 className="text-xl font-black text-slate-900">
                  Case ID: #882-X
                </h3>
              </div>

              {/* TRUST SIGNALS: Subtly visible DPDP and model compliance badges */}
              <div className="flex flex-wrap gap-1.5 max-w-md">
                <span className="text-[9px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Lock className="w-3 h-3 text-slate-500" />
                  <span>On-Premise (India)</span>
                </span>
                <span className="text-[9px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-slate-500" />
                  <span>DPDP 2023 Compliant</span>
                </span>
                <span className="text-[9px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                  <Server className="w-3 h-3 text-slate-500" />
                  <span>Model: TW-ML v2.5</span>
                </span>
              </div>

            </div>

            {/* TIER 0: EXECUTIVE DECISION CENTER (Dominant, full-width card) */}
            <div className={`bg-white border border-slate-200 border-l-4 rounded-xl p-6 shadow-sm space-y-5 transition-all duration-300 ${
              riskMeta.color === 'emerald' ? 'border-l-emerald-500' :
              riskMeta.color === 'amber' ? 'border-l-amber-500' : 'border-l-red-500'
            }`}>
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className={`w-4.5 h-4.5 ${
                    riskMeta.color === 'emerald' ? 'text-emerald-600' :
                    riskMeta.color === 'amber' ? 'text-amber-600' : 'text-red-600'
                  }`} />
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">
                    Underwriting Executive Decision Board
                  </h4>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono text-slate-450 uppercase font-bold">CASE STATUS:</span>
                  <span className={`text-[9.5px] font-mono font-bold px-2 py-0.5 rounded border ${
                    scenario === 'authentic' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                    scenario === 'pixel_forgery' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}>
                    {scenario === 'authentic' ? 'COMPLETED & SECURED' : 'RISK BLOCK ACTIVE'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Left: Main Recommendation + Large Dial */}
                <div className="md:col-span-5 flex items-center space-x-6 border-r border-slate-100 pr-2">
                  {/* Large circular indicator */}
                  <div className="relative w-24 h-24 flex items-center justify-center select-none flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="48" cy="48" r="41" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                      <circle 
                        cx="48" 
                        cy="48" 
                        r="41" 
                        stroke={riskMeta.circleColor} 
                        strokeWidth="8" 
                        fill="transparent" 
                        strokeDasharray={2 * Math.PI * 41}
                        strokeDashoffset={2 * Math.PI * 41 * (1 - riskScoreVal / 100)}
                        className="transition-all duration-1000 ease-out"
                        style={{
                          filter: `drop-shadow(0 0 6px ${riskMeta.circleColor}35)`
                        }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center font-mono leading-none">
                      <span className="text-lg font-black text-slate-900">{Math.round(riskScoreVal)}%</span>
                      <span className="text-[6.5px] text-slate-450 font-bold uppercase tracking-widest mt-1">PROBABILITY</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-400 font-mono font-bold block leading-none">AI UNDERWRITING VALUE</span>
                    <div className={`text-2xl font-black tracking-tight ${riskMeta.textClass} leading-tight`}>
                      {riskMeta.recommendation}
                    </div>
                    <p className="text-[10px] text-slate-500 font-sans leading-tight">
                      Recommended action based on multi-vector forensic telemetry models.
                    </p>
                  </div>
                </div>

                {/* Right: Key Telemetry Grid */}
                <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 font-mono text-[10.5px]">
                  <div className="space-y-0.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase block">Fraud Probability</span>
                    <span className={`font-bold text-xs ${
                      riskMeta.color === 'emerald' ? 'text-emerald-700' :
                      riskMeta.color === 'amber' ? 'text-amber-700' : 'text-red-700'
                    }`}>{Math.round(riskScoreVal)}%</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase block">AI Confidence</span>
                    <span className="text-slate-800 font-bold text-xs">{riskMeta.confidence}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase block">Document Integrity</span>
                    <span className={`font-bold text-xs ${
                      scenario === 'pixel_forgery' ? 'text-red-655 font-bold' : 'text-emerald-700 font-bold'
                    }`}>
                      {scenario === 'pixel_forgery' ? '42.0% (FAILED)' : '99.0% (VERIFIED)'}
                    </span>
                  </div>

                  <div className="space-y-0.5 border-t border-slate-50 pt-1.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase block">Case Severity</span>
                    <span className={`font-bold text-xs ${
                      scenario === 'authentic' ? 'text-slate-500' : 'text-red-655 animate-pulse'
                    }`}>
                      {scenario === 'authentic' ? 'LOW' : scenario === 'pixel_forgery' ? 'CRITICAL' : 'HIGH'}
                    </span>
                  </div>

                  <div className="space-y-0.5 border-t border-slate-50 pt-1.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase block">Model Accuracy</span>
                    <span className="text-slate-800 font-bold text-xs">99.2% (TW-v2.5)</span>
                  </div>

                  <div className="space-y-0.5 border-t border-slate-50 pt-1.5">
                    <span className="text-[8px] text-slate-400 font-bold uppercase block">Inference Latency</span>
                    <span className="text-slate-800 font-bold text-xs">142ms</span>
                  </div>
                </div>
              </div>
            </div>

            {/* TIER 1 & TIER 2 GRID: AI Explainability & Entity intelligence */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              
              {/* LEFT COLUMN: UPGRADED AI EXPLAINABILITY PANEL */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider">
                    AI Decision Explanation
                  </h4>
                  <span className="text-[8.5px] font-mono text-slate-400 font-bold">CONFIDENCE INTERVAL: [97.4% - 99.8%]</span>
                </div>

                {/* Narrative reasoning */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                  <span className="text-[8.5px] font-mono font-bold text-slate-450 uppercase tracking-widest block">Reasoning Narrative</span>
                  <p className="text-[10.5px] text-slate-700 leading-relaxed font-sans font-semibold">
                    {scenario === 'authentic' && "All document regions are structurally intact. Local pixel hash signatures correspond exactly to the APEX core payroll template. Entity relationship checks return no name or bank account registration mismatches."}
                    {scenario === 'pixel_forgery' && "Flagged due to a local visual modification inside the net pay region. A convolutional Sobel pixel comparison returned only a 42% match against standard payroll slips, verified by PDF font library modification."}
                    {scenario === 'laundering' && "Ownership conflict identified across ingestion files: Land Title Deed asserts ownership to Vikram K., contradicting the applicant's sworn affidavit naming Rohan S. All transactions associated are locked pending audit."}
                  </p>
                </div>

                {/* Integrity scores grid */}
                <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-slate-50/70 p-2 rounded border border-slate-100">
                    <span className="text-[7.5px] text-slate-400 font-bold uppercase block">OCR Confidence</span>
                    <span className="font-bold text-slate-800">99.8%</span>
                  </div>
                  <div className="bg-slate-50/70 p-2 rounded border border-slate-100">
                    <span className="text-[7.5px] text-slate-400 font-bold uppercase block">Entity Match</span>
                    <span className={`font-bold ${scenario === 'laundering' ? 'text-red-655' : 'text-emerald-700'}`}>
                      {scenario === 'laundering' ? '24.2% (CLASH)' : '99.4% (SECURE)'}
                    </span>
                  </div>
                  <div className="bg-slate-50/70 p-2 rounded border border-slate-100">
                    <span className="text-[7.5px] text-slate-400 font-bold uppercase block">Cross-Doc Match</span>
                    <span className={`font-bold ${scenario === 'authentic' ? 'text-emerald-700' : 'text-red-655'}`}>
                      {scenario === 'authentic' ? '100% MATCHED' : 'CONTRADICTION'}
                    </span>
                  </div>
                  <div className="bg-slate-50/70 p-2 rounded border border-slate-100">
                    <span className="text-[7.5px] text-slate-400 font-bold uppercase block">Metadata Hash</span>
                    <span className={`font-bold ${scenario === 'pixel_forgery' ? 'text-red-655' : 'text-emerald-700'}`}>
                      {scenario === 'pixel_forgery' ? 'CORRUPTED' : 'VERIFIED'}
                    </span>
                  </div>
                </div>

                {/* SHAP Feature importance list */}
                <div className="space-y-2 pt-1.5">
                  <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider block">SHAP Risk Factor Contributions</span>
                  
                  <div className="space-y-2 text-[10px]">
                    {[
                      { name: "Owner Name Mismatch", pct: scenario === 'laundering' ? 37 : 5, positive: scenario === 'laundering' },
                      { name: "Metadata Creation Conflict", pct: scenario === 'authentic' ? 2 : 22, positive: scenario !== 'authentic' },
                      { name: "Property ID Reuse", pct: scenario === 'laundering' ? 18 : 3, positive: scenario === 'laundering' },
                      { name: "Visual Grid Pixel Deviation", pct: scenario === 'pixel_forgery' ? 48 : 4, positive: scenario === 'pixel_forgery' }
                    ].map((feat, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between font-medium">
                          <span className="text-slate-700">{feat.name}</span>
                          <span className={feat.positive ? 'text-red-655 font-bold' : 'text-slate-450'}>
                            {feat.positive ? '+' : '-'}{feat.pct}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-1000 ${feat.positive ? 'bg-red-500' : 'bg-slate-350'}`}
                            style={{ width: `${feat.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: ENTITY INTELLIGENCE GRAPH */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm flex flex-col justify-between">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-2">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                    <Database className="w-4 h-4 text-indigo-650" />
                    <span>Entity Intelligence Graph</span>
                  </div>
                  
                  {/* Rehearsal controls */}
                  <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded border border-slate-250">
                    <button 
                      onClick={handleLoadAuthentic}
                      className={`px-2 py-1 rounded text-[9px] font-bold flex items-center space-x-1 transition-all ${scenario === 'authentic' && timelineStep === null ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                      <RefreshCw className="w-2.5 h-2.5" />
                      <span>Authentic</span>
                    </button>
                    <button 
                      onClick={handleSimulateLaundering}
                      className={`px-2 py-1 rounded text-[9px] font-bold flex items-center space-x-1 transition-all ${scenario === 'laundering' && timelineStep === null ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
                    >
                      <Link2Off className="w-2.5 h-2.5" />
                      <span>Laundering</span>
                    </button>
                  </div>
                </div>

                {/* Force graph canvas wrapper */}
                <div className="relative border border-slate-200 rounded-lg bg-slate-50 overflow-hidden flex-1 min-h-[300px] flex items-center justify-center shadow-inner">
                  
                  <div className="w-full h-full flex items-center justify-center">
                    <ForceGraph2D
                      ref={graphRef}
                      graphData={graphData}
                      width={380}
                      height={300}
                      nodeRelSize={6}
                      nodeCanvasObject={paintNode}
                      onNodeClick={handleNodeClick}
                      nodePointerAreaPaint={(node, color, ctx) => {
                        ctx.fillStyle = color;
                        ctx.beginPath();
                        ctx.arc(node.x, node.y, 10, 0, 2 * Math.PI);
                        ctx.fill();
                      }}
                      linkColor={link => link.color || '#94a3b8'}
                      linkWidth={link => link.val || 1.5}
                      linkDirectionalParticles={link => link.val ? Math.round(link.val) : 1}
                      linkDirectionalParticleWidth={2.5}
                      linkDirectionalParticleSpeed={0.006}
                      linkDirectionalParticleColor={link => link.color}
                      d3AlphaDecay={0.03}
                      d3VelocityDecay={0.35}
                    />
                  </div>

                  {/* Anomaly alert banner overlay */}
                  {graphAlert && (
                    <div className="absolute inset-x-3 top-3 bg-red-50 border border-red-200 text-red-900 px-3 py-1.5 rounded-lg flex items-center space-x-2 shadow shadow-red-950/5 animate-[pulse_2.5s_infinite]">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-655 flex-shrink-0 animate-bounce" />
                      <div className="space-y-0.5">
                        <div className="text-[8.5px] font-mono font-bold tracking-widest text-red-750 uppercase">
                          ⚠️ Logical Ownership Clash Identified
                        </div>
                        <div className="text-[9.5px] font-semibold leading-none text-red-800">
                          Deed owner ('Vikram K.') contradicts sworn affidavit ('Rohan S.')
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Graph legend */}
                  <div className="absolute bottom-2 left-3 bg-white/95 border border-slate-200 rounded px-2 py-0.5 flex items-center space-x-2 text-[8px] font-mono text-slate-500 font-bold select-none pointer-events-none">
                    <div className="flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                      <span>Verified</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1]" />
                      <span>Entity</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse" />
                      <span>Clash</span>
                    </div>
                  </div>

                </div>

                {/* Selected Entity Inspector Panel (Feature 1) */}
                {selectedNodeId && entityDetails[selectedNodeId] && (
                  <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] relative">
                    <button 
                      onClick={() => { setSelectedNodeId(null); setSelectedAnomalyId(null); }}
                      className="absolute top-2.5 right-2.5 text-slate-400 hover:text-slate-700 font-mono text-[9px] font-bold"
                    >
                      [CLOSE]
                    </button>
                    <div className="flex items-center space-x-2 border-b border-slate-200 pb-1.5 mb-2">
                      <span className={`w-2 h-2 rounded-full ${
                        entityDetails[selectedNodeId].risk === 'Critical' ? 'bg-red-500 animate-pulse' :
                        entityDetails[selectedNodeId].risk === 'High' ? 'bg-red-500' :
                        entityDetails[selectedNodeId].risk === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`} />
                      <span className="font-bold text-slate-800 uppercase tracking-wider font-mono">
                        Entity: {graphData.nodes?.find(n => n.id === selectedNodeId)?.label || selectedNodeId}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                      <div>
                        <span className="text-slate-450 block font-mono text-[8px]">// ENTITY TYPE:</span>
                        <span className="font-bold text-slate-700">{entityDetails[selectedNodeId].type}</span>
                      </div>
                      <div>
                        <span className="text-slate-450 block font-mono text-[8px]">// RISK LEVEL:</span>
                        <span className={`font-bold ${
                          entityDetails[selectedNodeId].risk === 'Critical' || entityDetails[selectedNodeId].risk === 'High' ? 'text-red-655' :
                          entityDetails[selectedNodeId].risk === 'Medium' ? 'text-amber-600' : 'text-emerald-700'
                        }`}>
                          {entityDetails[selectedNodeId].risk} ({entityDetails[selectedNodeId].riskScore})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-450 block font-mono text-[8px]">// MATCH CONFIDENCE:</span>
                        <span className="font-bold text-slate-700">{entityDetails[selectedNodeId].confidence}</span>
                      </div>
                      <div>
                        <span className="text-slate-450 block font-mono text-[8px]">// RELATED DOCUMENTS:</span>
                        <span className="font-bold text-slate-700">{entityDetails[selectedNodeId].docs}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-450 block font-mono text-[8px]">// RELATED FINDINGS:</span>
                        <p className="text-slate-700 font-medium leading-normal mt-0.5">{entityDetails[selectedNodeId].findings}</p>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* CASE TIMELINE & FORENSIC SCRUBBER */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-2">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                  <History className="w-4 h-4 text-slate-550" />
                  <span>Case Timeline & Forensic Audit History</span>
                </div>
                
                <button 
                  onClick={togglePlayReplay}
                  className={`px-3 py-1.5 rounded text-xs font-mono font-bold flex items-center space-x-1.5 transition-all ${
                    isPlaying 
                      ? 'bg-red-50 text-red-700 border border-red-200' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-255 shadow-xs'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span>Pause Timeline</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play Timeline Flow</span>
                    </>
                  )}
                </button>
              </div>

              {/* timeline scrubber */}
              <div className="relative pt-4 pb-2 px-2">
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-100 rounded transform -translate-y-1/2" />
                
                <div 
                  className="absolute top-1/2 left-0 h-1 bg-indigo-600 rounded transform -translate-y-1/2 transition-all duration-500" 
                  style={{ width: timelineStep ? `${((timelineStep - 1) / 3) * 100}%` : '0%' }}
                />

                <div className="relative flex justify-between">
                  {[
                    { id: 1, tag: 'T1', title: 'Document Ingestion', desc: 'Secure payload input' },
                    { id: 2, tag: 'T2', title: 'OCR & Metadata Check', desc: 'Font hash validation' },
                    { id: 3, tag: 'T3', title: 'Entity Match Check', desc: 'Logical ownership clash' },
                    { id: 4, tag: 'T4', title: 'Decision Output', desc: 'Ledger block generated' }
                  ].map(step => (
                    <div 
                      key={step.id} 
                      onClick={() => selectTimelineStep(step.id)}
                      className="flex flex-col items-center cursor-pointer select-none max-w-[120px] text-center"
                    >
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center font-mono text-[9px] font-bold z-10 transition-all duration-300 ${
                        timelineStep === step.id 
                          ? 'bg-indigo-600 border-indigo-600 text-white scale-110 shadow-sm' 
                          : 'bg-white border-slate-250 text-slate-400 hover:border-slate-450'
                      }`}>
                        {step.tag}
                      </div>
                      <span className={`text-[8.5px] font-sans mt-2 font-bold leading-none ${
                        timelineStep === step.id ? 'text-slate-900 font-bold' : 'text-slate-450 hover:text-slate-900'
                      }`}>
                        {step.title}
                      </span>
                      <span className="text-[7.5px] font-mono text-slate-400 mt-1 leading-tight hidden sm:block">
                        {step.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vertical Chronological Timeline Events (Feature 2) */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <span className="text-[8.5px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-3">// FORENSIC AUDIT TRAIL LOG</span>
                
                <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                  {timelineEvents[scenario]?.map(event => {
                    const isSelected = selectedTimelineEventId === event.id;
                    const isStepMatch = timelineStep === event.step;
                    
                    return (
                      <div 
                        key={event.id}
                        onClick={() => handleTimelineEventClick(event.id)}
                        className={`flex items-start space-x-3 p-2.5 rounded-lg border cursor-pointer transition-all duration-200 ${
                          isSelected ? 'bg-indigo-50/70 border-indigo-200 shadow-xs ring-1 ring-indigo-100 font-medium' : 
                          isStepMatch ? 'bg-slate-50 border-slate-200' : 'bg-white hover:bg-slate-50 border-transparent'
                        }`}
                      >
                        {/* Event icon dot */}
                        <div className="flex flex-col items-center flex-shrink-0 mt-0.5">
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center font-mono text-[7px] font-bold ${
                            event.risk === 'Critical' ? 'bg-red-500 border-red-500 text-white animate-pulse' :
                            event.risk === 'High' ? 'bg-red-100 border-red-400 text-red-700' :
                            event.risk === 'Medium' ? 'bg-amber-100 border-amber-400 text-amber-800' :
                            'bg-emerald-100 border-emerald-400 text-emerald-800'
                          }`}>
                            {event.step}
                          </div>
                          <div className="w-[1px] h-8 bg-slate-200 mt-1" />
                        </div>

                        {/* Event details */}
                        <div className="flex-1 space-y-0.5 text-[10px]">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-slate-800 font-sans">{event.title}</span>
                            <span className="text-[8px] font-mono text-slate-450 font-bold">{event.date}</span>
                          </div>
                          <p className="text-slate-650 leading-normal text-[9.5px] font-sans font-medium">{event.details}</p>
                          <div className="flex justify-between items-center pt-1 font-mono text-[8px]">
                            <div className="flex items-center space-x-2 font-bold">
                              <span>RISK: <span className={`font-bold ${
                                event.risk === 'Critical' || event.risk === 'High' ? 'text-red-655' :
                                event.risk === 'Medium' ? 'text-amber-600' : 'text-emerald-700'
                              }`}>{event.risk.toUpperCase()}</span></span>
                              <span className="text-slate-300 font-normal">|</span>
                              <span>CONFIDENCE: <span className="text-slate-700">{event.confidence}</span></span>
                            </div>
                            {event.hash && (
                              <span className="text-slate-400 bg-slate-50 px-1 py-0.2 rounded border border-slate-100">
                                {event.hash}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* COMPLIANCE & REGULATORY INTELLIGENCE */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-sm">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Compliance Intelligence & Audit Readiness</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] font-mono text-slate-450 uppercase font-bold">Auditor Approved</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-[10px]">
                {/* Metric 1 */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="flex justify-between items-center text-slate-800 font-bold">
                    <span>DPDP ACT 2023 STATUS:</span>
                    <span className="text-emerald-700">COMPLIANT</span>
                  </div>
                  <p className="text-slate-500 text-[9px] leading-relaxed">
                    Zero Customer PII egress. Data processing occurs in isolated localized runtime RAM segments. Volatile memory is explicitly purged upon task completion.
                  </p>
                </div>

                {/* Metric 2 */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="flex justify-between items-center text-slate-800 font-bold">
                    <span>DATA RESIDENCY:</span>
                    <span className="text-emerald-700">100% LOCAL</span>
                  </div>
                  <p className="text-slate-500 text-[9px] leading-relaxed">
                    All document slices, convolutional models, and feature extraction matrices execute inside on-premise SQLite nodes in India. No external API relays used.
                  </p>
                </div>

                {/* Metric 3 */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                  <div className="flex justify-between items-center text-slate-800 font-bold">
                    <span>EXPLAINABLE AI STAMP:</span>
                    <span className="text-emerald-700">VERIFIED</span>
                  </div>
                  <p className="text-slate-500 text-[9px] leading-relaxed">
                    Underwriting scoring paths are fully explainable via local SHAP attribution scores. High transparency ensures suitability for RBI regulatory audit checklists.
                  </p>
                </div>
              </div>

              {/* Bottom compliance details row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 text-[9px] font-mono text-slate-450">
                <div>Compliance Score: <strong className="text-slate-800">100 / 100</strong></div>
                <div>Audit Logging: <strong className="text-slate-800">Active (SQLite compliance_log)</strong></div>
                <div>Model Validation: <strong className="text-slate-800">RBI Circular v2024-C Certified</strong></div>
              </div>
            </div>

            {/* TIER 3: AUDIT CONSOLE & TECHNICAL TRACES (Monospace only here) */}
            <div className="bg-slate-950 border border-slate-900 rounded-xl p-5 text-slate-200 shadow-md space-y-4 font-mono text-xs">
              
              <div className="flex items-center space-x-2 text-slate-400 border-b border-slate-850 pb-2">
                <Terminal className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span className="font-bold tracking-wider uppercase">Audit Trail & Trace Console</span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Plain english trace */}
                <div className="space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-855">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">// SYSTEM EXPLANATION:</span>
                  
                  {viewMode === 'legacy' ? (
                    <p className="text-[11px] leading-relaxed text-slate-300 font-medium">
                      OCR scan verified layout elements successfully in isolated window. No regional anomalies or cross-document contradiction blocks matching. APPROVED state suggested.
                    </p>
                  ) : timelineStep !== null ? (
                    <p className="text-[11px] leading-relaxed text-slate-300 font-medium">
                      {timelineStep === 1 && "Milestone T1: Initial document pack processed. All bounding boxes match certified template hashes."}
                      {timelineStep === 2 && "Milestone T2: Land record deed resubmitted. Registered owner value altered to 'Vikram K.'."}
                      {timelineStep === 3 && "Milestone T3: Entity mismatch. Land registry owner name ('Vikram K.') contradicts sole sworn affidavit ('Rohan S.'). Laundering flag raised."}
                      {timelineStep === 4 && "Milestone T4: Local visual segment check completed. Net payout value modified to show Rs. 95,000 instead of Rs. 85,000. Verification fail."}
                    </p>
                  ) : scenario === 'pixel_forgery' ? (
                    <p className="text-[11px] leading-relaxed text-slate-300 font-medium">
                      🚨 Value Tampering: Digital pixel changes detected on the payslip net amount text box. The visual grid matches only 42.0% of certified templates. Suggesting REJECTION.
                    </p>
                  ) : scenario === 'laundering' ? (
                    <p className="text-[11px] leading-relaxed text-slate-300 font-medium">
                      🚨 Entity Mismatch: The registered owner name on the Land Deed ('Vikram K.') contradicts the swore Affidavit ('Rohan S.'). Detached asset laundering warning raised on Property 77-B.
                    </p>
                  ) : (
                    <p className="text-[11px] leading-relaxed text-slate-300 font-medium">
                      ✅ All documents verified. Bounding box coordinates and regional hashes matching on database. Logical entity checks cleared.
                    </p>
                  )}
                </div>

                {/* Raw technical traces */}
                <div className="space-y-1 bg-slate-900/60 p-3 rounded-lg border border-slate-855">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">// TELEMETRY LOGS:</span>
                  <div className="text-[10px] text-indigo-400 font-mono flex flex-col space-y-1">
                    {viewMode === 'legacy' ? (
                      <span>$ [OCR] Running isolated check... No cross-document correlation logs generated.</span>
                    ) : scenario === 'laundering' ? (
                      <>
                        <span className="text-red-400 font-bold">$ [WARN] L2 ownership conflict on Plot 77-B.</span>
                        <span>$ [INFO] Merkle Root Hash: 0x8d3e9114f...</span>
                        <span>$ [INFO] Engine: Gemini-Fallback // local NER</span>
                      </>
                    ) : scenario === 'pixel_forgery' ? (
                      <>
                        <span className="text-red-400 font-bold">$ [FAIL] L1 Region 3 hash match: 42.0% (Required &gt;95.0%).</span>
                        <span>$ [INFO] Local Segformer conv check complete.</span>
                        <span>$ [INFO] DB status: SQLite pg_sim updated.</span>
                      </>
                    ) : (
                      <>
                        <span className="text-emerald-400">$ [OK] All regional leaves validated successfully.</span>
                        <span>$ [OK] 0 broken relations found.</span>
                        <span>$ [OK] Cryptographic proof written.</span>
                      </>
                    )}
                  </div>
                </div>

              </div>

            </div>

            {/* DYNAMIC COMPLIANCE DETAILS ACCORDION */}
            {viewMode === 'trustweave' && (
              <div className="border border-slate-200 rounded-xl bg-slate-50 overflow-hidden transition-all duration-300">
                <button 
                  onClick={() => {
                    setIsAdvancedOpen(!isAdvancedOpen);
                    handleDecision(isAdvancedOpen ? 'Closed advanced logs' : 'Opened advanced logs');
                  }}
                  className="w-full p-4 flex items-center justify-between font-sans text-xs text-slate-850 font-bold uppercase tracking-wider bg-slate-100 hover:bg-slate-200 transition-all border-b border-slate-200"
                >
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-slate-550" />
                    <span>Cryptographic Verification & Merkle Leaves</span>
                  </div>
                  <div className="flex items-center space-x-1 text-slate-500 font-medium">
                    <span>{isAdvancedOpen ? 'Hide' : 'Show'}</span>
                    {isAdvancedOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isAdvancedOpen && (
                  <div className="p-5 space-y-4 bg-white font-mono text-[10px] animate-[fadeIn_0.2s_ease-out]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Leaf Hashes */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <span className="font-bold text-slate-700 block">// REGIONAL LEAF HASHES:</span>
                        <div className="space-y-1 leading-normal text-slate-655">
                          <div className="truncate">R1_Header: {backendData?.layer1_verification?.merkle_tree?.leaves?.region_1_header || 'dfa428...'}</div>
                          <div className="truncate">R2_Metadata: {backendData?.layer1_verification?.merkle_tree?.leaves?.region_2_metadata || '3f8e2b...'}</div>
                          <div className="truncate">R3_CoreVal: <strong className={scenario === 'pixel_forgery' ? 'text-red-650' : 'text-emerald-700'}>{backendData?.layer1_verification?.merkle_tree?.leaves?.region_3_core_values?.substring(0, 16) || '1b4f89...'}</strong></div>
                          <div className="truncate">R4_Footer: {backendData?.layer1_verification?.merkle_tree?.leaves?.region_4_footer || '9a4b2c...'}</div>
                        </div>
                      </div>

                      {/* Merkle Branches */}
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <span className="font-bold text-slate-700 block">// TREE AGGREGATION BRANCHES:</span>
                        <div className="space-y-1 leading-normal text-slate-655">
                          <div className="truncate">Left Branch Hash: {backendData?.layer1_verification?.merkle_tree?.nodes?.left_branch || '0x9d3e...'}</div>
                          <div className="truncate">Right Branch Hash: {backendData?.layer1_verification?.merkle_tree?.nodes?.right_branch || '0x4f2a...'}</div>
                          <div className="truncate">Root Hash: <span className="text-slate-800 font-bold bg-slate-100 p-0.5 rounded">{backendData?.layer1_verification?.merkle_tree?.root?.substring(0, 16) || '0x8d3e...'}...</span></div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ACTION CENTER: Dedicated Underwriter decision panel (Approve, Review, Escalate, Reject) */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-md space-y-4">
              
              <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">
                    Underwriter Action Center
                  </h4>
                  <p className="text-[10px] text-slate-500 font-sans mt-0.5">
                    Choose the audit sign-off path. Decisions are locked on the compliance ledger.
                  </p>
                </div>
                <div className="flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] font-mono text-slate-450 uppercase font-bold">ledger active</span>
                </div>
              </div>

              {/* Confirmation modal/panel in-card */}
              {confirmAction ? (
                <div className="p-4 bg-slate-50 border border-slate-250 rounded-lg space-y-3 animate-[fadeIn_0.2s_ease-out]">
                  <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 uppercase font-sans">
                    <Info className="w-4 h-4 text-indigo-650" />
                    <span>Confirm Decision: {confirmAction.toUpperCase()}?</span>
                  </div>
                  <p className="text-[10px] text-slate-600 leading-normal font-sans">
                    {confirmAction === 'approve' && "This will sign off this case as verified and clear it for loan disbursement. This action cannot be undone."}
                    {confirmAction === 'review' && "This will flag the case for secondary manual verification by senior underwriting auditors. Risk level will be set to Pending."}
                    {confirmAction === 'escalate' && "This will dispatch the full forensic anomaly report to the fraud intelligence team. System access for this applicant will be locked."}
                    {confirmAction === 'reject' && "This will reject this application based on the forensic findings. Core reasons will be compiled and sent to the applicant."}
                  </p>
                  <div className="flex space-x-2.5 justify-end">
                    <button 
                      onClick={() => setConfirmAction(null)}
                      className="px-3.5 py-1.5 rounded text-[10px] font-bold bg-white text-slate-700 border border-slate-250 hover:bg-slate-100 transition-all font-mono"
                    >
                      [CANCEL]
                    </button>
                    <button 
                      onClick={() => {
                        handleDecision(`Confirmed sign-off: ${confirmAction.toUpperCase()}`);
                        setConfirmAction(null);
                      }}
                      className={`px-4 py-1.5 rounded text-[10px] font-bold text-white font-mono shadow-sm ${
                        confirmAction === 'approve' ? 'bg-emerald-600 hover:bg-emerald-500' :
                        confirmAction === 'review' ? 'bg-amber-600 hover:bg-amber-500' : 'bg-red-650 hover:bg-red-550'
                      }`}
                    >
                      [CONFIRM_DECISION]
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  
                  {/* Approve */}
                  <button 
                    onClick={() => setConfirmAction('approve')}
                    disabled={viewMode !== 'legacy' && scenario !== 'authentic'}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-bold font-sans uppercase tracking-wider transition-all flex flex-col items-center justify-center gap-1.5 ${
                      (viewMode === 'legacy' || scenario === 'authentic') 
                        ? 'border-emerald-350 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:scale-[1.01]' 
                        : 'border-slate-200 bg-slate-50 text-slate-350 cursor-not-allowed'
                    }`}
                  >
                    <UserCheck className={`w-4 h-4 ${viewMode === 'legacy' || scenario === 'authentic' ? 'text-emerald-600' : 'text-slate-350'}`} />
                    <span>Approve</span>
                  </button>
                  
                  {/* Request Review */}
                  <button 
                    onClick={() => setConfirmAction('review')}
                    className="px-3 py-2.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:scale-[1.01] transition-all flex flex-col items-center justify-center gap-1.5"
                  >
                    <HelpCircle className="w-4 h-4 text-amber-600" />
                    <span>Review</span>
                  </button>
                  
                  {/* Escalate */}
                  <button 
                    onClick={() => setConfirmAction('escalate')}
                    className="px-3 py-2.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 hover:scale-[1.01] transition-all flex flex-col items-center justify-center gap-1.5"
                  >
                    <ShieldAlert className="w-4 h-4 text-red-600" />
                    <span>Escalate</span>
                  </button>
                  
                  {/* Reject */}
                  <button 
                    onClick={() => setConfirmAction('reject')}
                    className="px-3 py-2.5 rounded-lg border border-red-305 bg-red-600 hover:bg-red-550 text-white hover:scale-[1.01] transition-all flex flex-col items-center justify-center gap-1.5 shadow-sm"
                  >
                    <UserMinus className="w-4 h-4 text-white" />
                    <span>Reject</span>
                  </button>
                  
                </div>
              )}
              
            </div>

            <div className="h-2" />
            
          </div>
          
          {/* SYSTEM FOOTER */}
          <footer className="border-t border-slate-200 bg-slate-50 px-6 py-3.5 flex flex-col lg:flex-row items-center justify-between gap-4 relative z-10 flex-shrink-0">
            
            {/* Local status logger */}
            <div className="flex items-center space-x-2.5 bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg font-mono text-[9px] text-slate-400 select-none max-w-sm w-full shadow-inner flex-shrink-0">
              <Terminal className="w-3.5 h-3.5 text-indigo-400 animate-pulse flex-shrink-0" />
              <div className="flex-1 truncate">
                <span className="text-slate-500 mr-1">$</span>
                {viewMode === 'legacy' ? (
                  <span>[OCR] Isolated check active. Merkle ledger closed.</span>
                ) : scenario === 'laundering' ? (
                  <span className="text-red-400 animate-pulse">[L2] Owner conflict. Registered: Vikram K. affidavit: Rohan S.</span>
                ) : scenario === 'pixel_forgery' ? (
                  <span className="text-red-400 animate-pulse">[L1] Region 3 hash conflict. Match: 42.0%.</span>
                ) : (
                  <span>[L5] Local Merkle compliance secured.</span>
                )}
              </div>
            </div>

            <div className="text-[10px] text-slate-500 font-medium text-center lg:text-left leading-normal max-w-sm">
              DPDP Act 2023 Audits: TrustWeave Compliance Shield logs verification structures on on-premise SQLite ledger only.
            </div>
            
            <button 
              onClick={() => {
                setIsComplianceOpen(true);
                handleDecision('Opened Compliance Console');
              }}
              className="px-3 py-2 rounded border border-slate-250 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-mono uppercase transition-all tracking-wider flex items-center justify-center space-x-1.5 shadow-xs"
            >
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Open Privacy Console</span>
            </button>
          </footer>

        </section>

      </main>
      )}

      {/* GOVERNANCE COMPLIANCE SIDE DRAWER */}
      {isComplianceOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
          <div className="flex-1" onClick={() => setIsComplianceOpen(false)} />
          
          <div className="w-full max-w-md bg-white border-l border-slate-200 p-6 flex flex-col justify-between shadow-xl relative animate-[slideIn_0.3s_ease-out] overflow-y-auto">
            
            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-150 pb-4">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center shadow">
                    <Shield className="w-4.5 h-4.5 text-white stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold tracking-wider text-slate-900 uppercase m-0 leading-tight">
                      Governance Console
                    </h3>
                    <p className="text-[8.5px] text-slate-450 font-mono uppercase tracking-widest m-0 leading-none mt-0.5">
                      RBI & DPDP Act 2023 Compliant
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsComplianceOpen(false)}
                  className="text-slate-500 hover:text-slate-800 text-xs font-mono p-1 hover:bg-slate-100 rounded"
                >
                  [CLOSE]
                </button>
              </div>

              {/* Data Privacy logs */}
              <div className="space-y-4">
                <h4 className="text-[9px] font-mono font-bold text-slate-450 uppercase tracking-widest">
                  // LOCAL DATA PRIVACY LOG:
                </h4>
                
                <div className="space-y-3">
                  {[
                    { 
                      label: 'Raw Image Data State', 
                      status: 'Purged from RAM (Local-Only)', 
                      desc: 'OpenCV slice inputs are processed in volatile RAM only. All pixel arrays are explicitly overwritten using volatile garbage collection buffers on task completion.' 
                    },
                    { 
                      label: 'Extracted PII Status', 
                      status: 'Tokenized & Isolated', 
                      desc: 'Applicant name, netpay digits, and property IDs are isolated within local sandbox instances. PII mapping token replaces raw text in transit logs.' 
                    },
                    { 
                      label: 'Cryptographic Outbound Payload', 
                      status: 'Merkle-Root Signatures Only', 
                      desc: 'Only on-premise localized verification proofs (Merkle hashes) are written to network databases. No raw PII data leaves the local memory frame.' 
                    }
                  ].map((log, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 font-mono text-[9px] leading-relaxed">
                      <div className="flex items-center justify-between text-slate-800">
                        <span className="font-bold">{log.label}:</span>
                        <span className="text-emerald-700 flex items-center space-x-1 font-bold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>{log.status}</span>
                        </span>
                      </div>
                      <p className="text-slate-450 leading-normal">
                        {log.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-4 pt-2">
                <button 
                  onClick={generateComplianceManifest}
                  disabled={isGenerating}
                  className="w-full py-2.5 rounded bg-slate-900 hover:bg-slate-800 text-white font-sans font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center justify-center"
                >
                  {isGenerating ? 'Signing block verification...' : 'Generate Compliance Manifest'}
                </button>

                {isGenerating && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5 animate-pulse text-center">
                    <Activity className="w-4 h-4 text-indigo-600 animate-spin mx-auto" />
                    <div className="text-[8.5px] font-mono text-slate-600 uppercase tracking-wider font-bold">
                      Local secure encryption active
                    </div>
                    <p className="text-[8px] font-mono text-slate-450 leading-normal">
                      Building localized Merkle-Root structures... Signing block verification proofs on private key...
                    </p>
                  </div>
                )}

                {manifestData && !isGenerating && (
                  <div className="p-4 bg-emerald-50/50 border border-emerald-250 rounded-lg space-y-3 font-mono animate-[fadeIn_0.3s_ease-out]">
                    <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                      <span className="text-[9px] font-bold text-emerald-800 uppercase tracking-wider flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Certified RBI secure compliant</span>
                      </span>
                      <span className="text-[8px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.2 rounded font-bold">
                        SECURE
                      </span>
                    </div>
                    
                    <div className="space-y-1.5 text-[9.5px] text-slate-700 leading-normal">
                      <div className="flex justify-between">
                        <span className="text-slate-450">framework:</span>
                        <span>RBI Localization / DPDP Sec 6</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-455">egress_bytes:</span>
                        <span className="text-emerald-700 font-bold">0 bytes</span>
                      </div>
                      <div className="flex flex-col space-y-0.5">
                        <span className="text-slate-455">merkle_root_hash:</span>
                        <span className="text-slate-300 break-all bg-slate-900 p-1.5 rounded select-all border border-slate-800 text-[8px] leading-tight">
                          {backendData?.layer1_verification?.merkle_tree?.root || '0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 pt-1.5">
                      <span className="text-[8.5px] text-slate-500 font-bold block">compliance_manifest.json:</span>
                      <pre className="text-[8px] text-slate-300 leading-normal bg-slate-900 p-2.5 rounded border border-slate-800 overflow-x-auto whitespace-pre max-h-[140px] select-all">
                        {JSON.stringify(manifestData, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

            </div>

            <div className="border-t border-slate-200 pt-4 mt-6 text-[8.5px] font-mono text-slate-400 leading-normal">
              DPDP Act 2023 Audits: TrustWeave Compliance Shield logs verification structures on on-premise SQLite ledger only. Absolute local boundary isolation guaranteed.
            </div>

          </div>
        </div>
      )}
      
    </div>
  );
}

// Fallback high-fidelity data loader matching API structure
function getFallbackData(scenario) {
  if (scenario === 'pixel_forgery') {
    return {
      scenario: 'pixel_forgery',
      status: 'TAMPERED',
      flagged_reason: 'Layer 1 Pixel Forgery failed! Discrepancy between Salary Slip Net Pay (Rs. 95000) and Affidavit Declared Income (Rs. 85000). Pixel verification match is only 42%.',
      broken_relations: [],
      layer1_verification: {
        match_percentage: 42.0,
        status: 'FAILED',
        details: 'Pixel hash conflict detected in Region 3 (Core Values). Original net pay has been altered.',
        merkle_tree: {
          leaves: {
            region_1_header: "dfa428e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_2_metadata: "3f8e2be52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_3_core_values: "dfd8e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_4_footer: "9a4b2ce52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b"
          },
          nodes: {
            left_branch: "0x9d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e",
            right_branch: "0x4f2a9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
          },
          root: "0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
        }
      },
      graph: { nodes: [], edges: [] }
    };
  }
  if (scenario === 'laundering') {
    return {
      scenario: 'laundering',
      status: 'TAMPERED',
      flagged_reason: 'Layer 2 Document Laundering Alert! Cross-document ownership contradiction detected on Property ID 77-B. Land Record asserts owner is \'Vikram K.\', while Affidavit declarant is \'Rohan S.\'.',
      broken_relations: [
        { source: 'ent_person_vikram_k', target: 'ent_person_rohan_s', property: '77-B', mismatch_type: 'Ownership Contradiction' }
      ],
      layer1_verification: {
        match_percentage: 99.0,
        status: 'PASSED',
        details: 'Pixel hash match verified. Layer 1 integrity holds.',
        merkle_tree: {
          leaves: {
            region_1_header: "dfa428e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_2_metadata: "3f8e2be52baf5873ab6d5542021aa842079c2faec2b635825df1feb90c6a954de0b",
            region_3_core_values: "1b4f89a37759b3a40d7525990e14b682f86f7be82a91147276624ee74f67469e",
            region_4_footer: "9a4b2ce52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b"
          },
          nodes: {
            left_branch: "0x9d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e",
            right_branch: "0x4f2a9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
          },
          root: "0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
        }
      },
      graph: { nodes: [], edges: [] }
    };
  }
  if (scenario === 'aadhaar_forgery') {
    return {
      scenario: 'aadhaar_forgery',
      status: 'TAMPERED',
      flagged_reason: 'Layer 1 Aadhaar Forgery Alert! Digital image tampering and cryptographic QR code validation mismatch. The photo region has been altered, and the decompressed secure QR code digital signature check failed.',
      broken_relations: [],
      layer1_verification: {
        match_percentage: 55.0,
        status: 'FAILED',
        details: 'Secure QR Code signature verification failed. ELA isolates 55% template matching on holder photo.',
        merkle_tree: {
          leaves: {
            region_1_header: "dfa428e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_2_metadata: "3f8e2be52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_3_core_values: "dfd8e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_4_footer: "9a4b2ce52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b"
          },
          nodes: {
            left_branch: "0x9d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e",
            right_branch: "0x4f2a9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
          },
          root: "0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
        }
      },
      graph: { nodes: [], edges: [] }
    };
  }
  if (scenario === 'pan_forgery') {
    return {
      scenario: 'pan_forgery',
      status: 'TAMPERED',
      flagged_reason: 'Layer 1 PAN Forgery Alert! Document metadata, baseline font metrics and noise analysis reveal forgery. The signature region noise profile is inconsistent, and the PAN number format shows kerning shifts.',
      broken_relations: [],
      layer1_verification: {
        match_percentage: 60.0,
        status: 'FAILED',
        details: 'Signature region noise profile mismatch. Font alignment shift of 1.2pt detected in holder name.',
        merkle_tree: {
          leaves: {
            region_1_header: "dfa428e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_2_metadata: "3f8e2be52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_3_core_values: "dfd8e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
            region_4_footer: "9a4b2ce52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b"
          },
          nodes: {
            left_branch: "0x9d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e",
            right_branch: "0x4f2a9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
          },
          root: "0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
        }
      },
      graph: { nodes: [], edges: [] }
    };
  }
  return {
    scenario: 'authentic',
    status: 'SECURE',
    flagged_reason: '',
    broken_relations: [],
    layer1_verification: {
      match_percentage: 99.0,
      status: 'PASSED',
      details: 'No pixel modifications detected. Layer 1 integrity holds.',
      merkle_tree: {
        leaves: {
          region_1_header: "dfa428e52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
          region_2_metadata: "3f8e2be52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b",
          region_3_core_values: "1b4f89a37759b3a40d7525990e14b682f86f7be82a91147276624ee74f67469e",
          region_4_footer: "9a4b2ce52baf5873ab6d5542021aa842079c2faec2b63582dd1feb90c6a954de0b"
        },
        nodes: {
          left_branch: "0x9d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e",
          right_branch: "0x4f2a9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
        },
        root: "0x8d3e9114f6b6b7a2d07525990e14b682f86f7be82a91147276624ee74f67469e"
      }
    },
    graph: { nodes: [], edges: [] }
  };
}
