import { Icon } from "@/components/icons/Icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import type { ConsequenceItem, DecisionDetail, ReferenceLine } from "@/lib/consequences";

/**
 * What the case says about the participant's decisions, shared by "Tu recorrido" and the summary:
 * the consequences (causal or risk) and, per decision, the reasons, feedback and references.
 * `compact` is the mobile size.
 */

interface ConsequenceListProps {
  consequences: readonly ConsequenceItem[];
  compact?: boolean;
  /** Also shows the explanation of each consequence and what its label means. */
  explained?: boolean;
}

export function ConsequenceList({ consequences, compact = false, explained = false }: ConsequenceListProps) {
  return (
    <ul aria-label="Consecuencias" className="flex w-full flex-col gap-2">
      {consequences.map((consequence, index) => (
        <li
          key={`${index}-${consequence.title}`}
          className={cn("flex flex-col gap-1 rounded-[10px] bg-page", compact ? "px-3 py-2" : "px-4 py-3")}
        >
          <StatusBadge tone={consequence.relation.tone} icon={consequence.relation.icon}>
            {consequence.relation.label}
          </StatusBadge>
          <span className={cn("font-semibold text-brand-deep", compact ? "text-sm leading-5" : "text-[15px] leading-[22px]")}>
            {consequence.title}
          </span>
          {explained && consequence.explanation && (
            <span className={cn("text-body", compact ? "text-[13px] leading-[19px]" : "text-sm leading-[21px]")}>
              {consequence.explanation}
            </span>
          )}
          {consequence.causes && (
            <span className="text-[13px] leading-[19px] text-brand-stone">{consequence.causes}</span>
          )}
          {explained && <span className="text-[13px] leading-[19px] text-brand-stone">{consequence.relation.note}</span>}
        </li>
      ))}
    </ul>
  );
}

function Reference({ reference }: { reference: ReferenceLine }) {
  return (
    <li className="flex flex-col gap-0.5 border-l-2 border-tint pl-3">
      <span className="text-[13px] leading-[19px] font-semibold text-brand-blue">{reference.category}</span>
      {reference.url ? (
        <a
          href={reference.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1 font-semibold text-brand-deep underline underline-offset-2 hover:text-brand-blue"
        >
          {reference.title}
          <Icon name="arrow-right" size={14} className="shrink-0" />
          <span className="sr-only">(se abre en una pestaña nueva)</span>
        </a>
      ) : (
        <span className="font-semibold text-brand-deep">{reference.title}</span>
      )}
      {reference.meta && <span>{reference.meta}</span>}
      {reference.scope && (
        <span className="flex items-start gap-1 text-[#8a5a00]">
          <Icon name="info" size={14} className="mt-[3px] shrink-0" />
          {reference.scope}
        </span>
      )}
    </li>
  );
}

/** Reasons, feedback and references of one decision. */
export function DecisionDetailList({ detail, compact = false }: { detail: DecisionDetail; compact?: boolean }) {
  const text = compact ? "text-[13px] leading-[19px]" : "text-sm leading-[21px]";
  if (detail.reasons.length + detail.feedback.length + detail.references.length === 0) return null;
  return (
    <div className={cn("mt-1 flex flex-col gap-2 text-brand-stone", text)}>
      {(detail.reasons.length > 0 || detail.feedback.length > 0) && (
        <ul className="flex flex-col gap-1">
          {detail.reasons.map((reason) => (
            <li key={`reason-${reason}`}>Tu razón: {reason}</li>
          ))}
          {detail.feedback.map((item) => (
            <li key={`feedback-${item.label}-${item.body}`}>
              <span className="font-semibold text-brand-deep">{item.label}:</span> {item.body}
            </li>
          ))}
        </ul>
      )}
      {detail.references.length > 0 && (
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-brand-deep">Referencias</p>
          <ul className="flex flex-col gap-2">
            {detail.references.map((reference, index) => (
              <Reference key={`${index}-${reference.title}`} reference={reference} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
