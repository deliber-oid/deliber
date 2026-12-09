import { CIVIC_BRIEFING_FIELDS, type CivicBriefing, type CivicBriefingKey } from "@/lib/civic-briefing";
import { Textarea } from "@/components/ui/textarea";

export function BriefingFields({
  values,
  errors,
  onChange,
  disabled = false,
}: {
  values: CivicBriefing;
  errors?: Partial<Record<CivicBriefingKey, string>>;
  onChange: (key: CivicBriefingKey, value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6">
      {CIVIC_BRIEFING_FIELDS.map((field) => (
        <div key={field.key} className="flex flex-col gap-2">
          <label htmlFor={`briefing-${field.key}`} className="text-sm font-semibold">
            {field.label}
          </label>
          <p className="text-xs leading-5 text-muted-foreground">{field.hint}</p>
          <Textarea
            id={`briefing-${field.key}`}
            value={values[field.key]}
            disabled={disabled}
            className="min-h-28 rounded-2xl border-0 bg-[#ececec] px-4 py-3 shadow-none [color-scheme:light] focus-visible:ring-ring/50 dark:[color-scheme:dark]"
            onChange={(event) => onChange(field.key, event.target.value)}
            aria-invalid={Boolean(errors?.[field.key])}
          />
          {errors?.[field.key] ? (
            <p className="mt-1.5 text-sm text-destructive" role="alert">
              {errors[field.key]}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
