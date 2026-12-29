"use client";

import { useTranslations } from "next-intl";
import { FormField, FIELD_CLASS } from "@/components/ui/FormField";

export interface EnglishFieldsValue {
  titleEn: string;
  descriptionEn: string;
  districtEn: string;
}

export const EMPTY_ENGLISH_FIELDS: EnglishFieldsValue = {
  titleEn: "",
  descriptionEn: "",
  districtEn: "",
};

/** Populate the fields from a stored listing. */
export function englishFieldsFrom(listing: {
  titleEn: string | null;
  descriptionEn: string | null;
  districtEn: string | null;
}): EnglishFieldsValue {
  return {
    titleEn: listing.titleEn ?? "",
    descriptionEn: listing.descriptionEn ?? "",
    districtEn: listing.districtEn ?? "",
  };
}

/** Trimmed values; the API stores a blank one as "no English copy". */
export function englishFieldsPayload(
  value: EnglishFieldsValue
): EnglishFieldsValue {
  return {
    titleEn: value.titleEn.trim(),
    descriptionEn: value.descriptionEn.trim(),
    districtEn: value.districtEn.trim(),
  };
}

/** Translation keys of what is wrong. Blank is fine; too short is not. */
export function englishFieldsErrors(
  value: EnglishFieldsValue
): Partial<Record<keyof EnglishFieldsValue, string>> {
  const { titleEn, descriptionEn } = englishFieldsPayload(value);

  return {
    ...(titleEn && titleEn.length < 5
      ? { titleEn: "validation.titleMin" }
      : {}),
    ...(descriptionEn && descriptionEn.length < 20
      ? { descriptionEn: "validation.descriptionMin" }
      : {}),
  };
}

interface EnglishFieldsProps {
  value: EnglishFieldsValue;
  onChange: (next: EnglishFieldsValue) => void;
  errors?: Partial<Record<string, string>>;
  idPrefix?: string;
}

/**
 * Optional English copy, shown to visitors browsing in English.
 * Shared by the create and edit forms so the two never drift apart.
 */
export function EnglishFields({
  value,
  onChange,
  errors = {},
  idPrefix = "",
}: EnglishFieldsProps) {
  const t = useTranslations();
  const id = (name: string) => `${idPrefix}${name}`;

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">
        {t("englishFields.section")}
      </h2>
      <p className="text-sm text-gray-500 mb-4">{t("englishFields.hint")}</p>

      <div className="space-y-4">
        <FormField
          id={id("titleEn")}
          label={t("englishFields.title")}
          error={errors.titleEn}
        >
          <input
            id={id("titleEn")}
            type="text"
            dir="ltr"
            lang="en"
            autoComplete="off"
            value={value.titleEn}
            onChange={(e) => onChange({ ...value, titleEn: e.target.value })}
            placeholder={t("englishFields.titlePlaceholder")}
            className={FIELD_CLASS}
            maxLength={200}
            aria-invalid={Boolean(errors.titleEn)}
          />
        </FormField>

        <FormField
          id={id("descriptionEn")}
          label={t("englishFields.description")}
          error={errors.descriptionEn}
        >
          <textarea
            id={id("descriptionEn")}
            dir="ltr"
            lang="en"
            value={value.descriptionEn}
            onChange={(e) =>
              onChange({ ...value, descriptionEn: e.target.value })
            }
            rows={5}
            className={`${FIELD_CLASS} resize-y`}
            maxLength={5000}
            aria-invalid={Boolean(errors.descriptionEn)}
          />
        </FormField>

        <FormField id={id("districtEn")} label={t("englishFields.district")}>
          <input
            id={id("districtEn")}
            type="text"
            dir="ltr"
            lang="en"
            autoComplete="off"
            value={value.districtEn}
            onChange={(e) => onChange({ ...value, districtEn: e.target.value })}
            placeholder={t("englishFields.districtPlaceholder")}
            className={FIELD_CLASS}
            maxLength={100}
          />
        </FormField>
      </div>
    </section>
  );
}
