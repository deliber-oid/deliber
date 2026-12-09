import type { Metadata } from "next";
import { InstitutionForm } from "@/components/admin/institution-form";
import { readInstitutionProfile } from "@/server/services/municipality";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entidad",
};

export default async function EntidadPage() {
  let profile;
  try {
    profile = await readInstitutionProfile();
  } catch (error) {
    console.error(error);
    return (
      <div className="tile px-5 py-6">
        <p className="text-sm leading-relaxed">
          No se ha podido leer la ficha del ayuntamiento. Si la base es Supabase, aplica la migración 008.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <p className="px-1 text-sm leading-relaxed text-muted-foreground">
        Denominación, escudo, enlaces de la sede electrónica y el texto de privacidad que identifica al municipio.
      </p>
      <InstitutionForm
        initial={{
          officialName: profile.officialName,
          coatOfArmsUrl: profile.coatOfArmsUrl,
          electronicOfficeUrl: profile.electronicOfficeUrl,
          registryUrl: profile.registryUrl,
          privacyText: profile.privacyText,
        }}
      />
    </div>
  );
}
