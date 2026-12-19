interface StatusBadgeProps {
  status: string;
}

const STYLE_MAP: Record<string, string> = {
  APPROVED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
  VERIFIED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
  AVAILABLE: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
  DELIVERED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
  COMPLETED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
  FULFILLED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',

  PENDING: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  UNDER_REVIEW: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  VERIFIED_AND_ESCALATED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  PARTIALLY_ALLOCATED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  PARTIALLY_RESERVED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  ESCALATED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  ALLOCATED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  CONFIRMED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  ACCEPTED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  PICKED_UP: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  IN_TRANSIT: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  DISPATCHED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  DEPLOYED: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  ON_MISSION: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  ASSIGNED: 'bg-slate-100 text-slate-700 border-slate-200',

  HIGH: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  PENDING_RETURN: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  MEDIUM: 'bg-[#EFF6FF] text-[#1B365D] border-[#BFDBFE]',
  LOW: 'bg-slate-100 text-slate-600 border-slate-200',

  CRITICAL: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  REJECTED: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  EXPIRED: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  FAILED: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
  FULLY_ALLOCATED: 'bg-slate-100 text-slate-700 border-slate-200',
  RESERVED: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
  RETURNED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
  RESCUE_COMPLETED: 'bg-[#ECFDF5] text-[#1E7A56] border-[#A7F3D0]',
};

const LABEL_MAP: Record<string, string> = {
  PARTIALLY_ALLOCATED: 'Partially Allocated',
  FULLY_ALLOCATED: 'Fully Allocated',
  PARTIALLY_RESERVED: 'Partially Reserved',
  RESERVED: 'Reserved',
  ON_MISSION: 'On Mission',
  DEPLOYED: 'Deployed',
  RETURNED: 'Returned',
  PENDING_RETURN: 'Pending Return',
  RESCUE_COMPLETED: 'Rescue Completed',
  UNDER_REVIEW: 'Under Review',
  VERIFIED_AND_ESCALATED: 'Verified & Escalated',
  PICKED_UP: 'Picked Up',
  IN_TRANSIT: 'In Transit',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = (status || '').toUpperCase();
  const classes = STYLE_MAP[normalized] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label =
    LABEL_MAP[normalized] ||
    normalized
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap ${classes}`}>
      {label}
    </span>
  );
}
