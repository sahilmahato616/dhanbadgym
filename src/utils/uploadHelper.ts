import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { EnquiryRecord, PaymentRecord, SiteSettings } from '../types';

export interface UploadResult {
  url: string;
  originalName: string;
  mimeType: string;
  sizeLabel: string;
}

const ALLOWED_CLIENT_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'application/pdf',
  'video/mp4',
  'text/plain',
]);

export function validateUploadFile(file: File, maxMb = 25): string | null {
  if (!ALLOWED_CLIENT_MIME.has(file.type)) {
    return `Unsupported format (${file.type || 'unknown'}). Allowed: JPG, PNG, WEBP, ICO, PDF, MP4, TXT.`;
  }
  if (file.size > maxMb * 1024 * 1024) {
    return `File "${file.name}" exceeds the ${maxMb} MB maximum upload limit.`;
  }
  return null;
}

export async function uploadFileToServer(file: File): Promise<UploadResult> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in first to upload files.');
  }
  const validationErr = validateUploadFile(file);
  if (validationErr) {
    throw new Error(validationErr);
  }
  const token = await currentUser.getIdToken();
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'File upload failed.');
  }
  return data as UploadResult;
}

export async function submitEnquiry(payload: {
  type: EnquiryRecord['type'];
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
  metadata?: string;
}): Promise<void> {
  const cleanPayload = {
    type: payload.type,
    fullName: payload.fullName.trim().slice(0, 120),
    email: payload.email.trim().slice(0, 160),
    phone: payload.phone.trim().slice(0, 40),
    subject: (payload.subject || '').trim().slice(0, 200),
    message: payload.message.trim().slice(0, 3000),
    metadata: (payload.metadata || '').trim().slice(0, 1000),
    status: 'New' as const,
    createdAt: serverTimestamp(),
  };

  try {
    await addDoc(collection(db, 'enquiries'), cleanPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'enquiries');
  }
}

export async function logAdminActivity(
  action: string,
  moduleName: string,
  details: string
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser) return;
  try {
    await addDoc(collection(db, 'activityLogs'), {
      action: action.trim().slice(0, 120) || 'Admin Action',
      module: moduleName.trim().slice(0, 80) || 'CMS',
      details: details.trim().slice(0, 500) || 'Updated record',
      actorUid: currentUser.uid,
      actorEmail: currentUser.email || 'admin@dhanbadgym',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Non-blocking audit logging fallback notice
    console.warn('Activity log write skipped:', err);
  }
}

export function triggerTextDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(filename, blob);
}

export function triggerCsvDownload(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(filename, blob);
}

export function triggerJsonDownload(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  triggerBlobDownload(filename, blob);
}

function triggerBlobDownload(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildPaymentReceiptText(
  payment: PaymentRecord,
  settings: SiteSettings
): string {
  const lines = [
    '============================================================',
    `${settings.siteName || 'DHANBAD GYM – WORLD CLASS'}`,
    `${settings.heroTagline || 'TRAIN HARD • LIVE STRONG'}`,
    'OFFICIAL MEMBERSHIP PAYMENT RECEIPT',
    '============================================================',
    `Receipt No     : ${payment.receiptNumber}`,
    `Payment Date   : ${payment.paymentDate}`,
    `Status         : ${payment.status}`,
    `Verification   : ${payment.verifiedConfirmed ? 'VERIFIED AT DESK / GATEWAY' : 'PENDING VERIFICATION'}`,
    '------------------------------------------------------------',
    `Member Name    : ${payment.memberName}`,
    `Member Email   : ${payment.memberEmail || 'On File'}`,
    `Plan           : ${payment.planName}`,
    `Amount Paid    : INR ${payment.amountInr.toLocaleString('en-IN')}`,
    `Method         : ${payment.paymentMethod}`,
    `Transaction Ref: ${payment.transactionRef || 'N/A'}`,
  ];
  if (payment.status === 'Refunded') {
    lines.push('------------------------------------------------------------');
    lines.push(`Refund Amount  : INR ${(payment.refundAmountInr ?? payment.amountInr).toLocaleString('en-IN')}`);
    lines.push(`Refund Date    : ${payment.refundDate || 'Recorded'}`);
    lines.push(`Refund Reason  : ${payment.refundReason || 'Approved by Admin'}`);
  }
  lines.push('------------------------------------------------------------');
  lines.push(`Recorded By    : ${payment.recordedBy}`);
  lines.push(`Facility Addr  : ${settings.address}`);
  lines.push(`Contact        : ${settings.phone} | ${settings.email}`);
  lines.push('============================================================');
  return lines.join('\n');
}

export function addMonthsIso(startDateStr: string, months: number): string {
  const base = startDateStr ? new Date(`${startDateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) {
    const fallback = new Date();
    fallback.setMonth(fallback.getMonth() + months);
    return fallback.toISOString().slice(0, 10);
  }
  base.setMonth(base.getMonth() + months);
  return base.toISOString().slice(0, 10);
}
