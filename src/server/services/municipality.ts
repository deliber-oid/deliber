import type { ExpedienteNav } from "@/lib/admin-nav";
import { calendarDaysUntil, isClosingSoon } from "@/lib/closing-window";
import { topicIdSchema } from "@/schemas/topic";
import type { InstitutionSettingsInput } from "@/schemas/admin";
import { requireAdministrator } from "@/server/auth/access";
import { getRepository } from "@/server/repositories";
import type { InstitutionProfile, TopicStatus } from "@/types/domain";

export type ClosingNotice = {
  id: string;
  fileNumber: string;
  title: string;
  endsOn: string;
  daysLeft: number;
};

export type RecentConsultation = {
  id: string;
  fileNumber: string;
  title: string;
  status: TopicStatus;
  updatedAt: string;
};

export type MunicipalOverview = {
  activeConsultations: number;
  blindCensus: number;
  votes: number;
  pendingProposals: number;
  closingSoon: ClosingNotice[];
  recent: RecentConsultation[];
};

const emptyProfile = (): InstitutionProfile => ({
  officialName: "",
  coatOfArmsUrl: "",
  electronicOfficeUrl: "",
  registryUrl: "",
  privacyText: "",
  updatedAt: null,
});

export async function readExpedienteById(id: string): Promise<ExpedienteNav | null> {
  if (!topicIdSchema.safeParse(id).success) return null;
  await requireAdministrator();
  const topic = await getRepository().getTopic(id);
  if (!topic) return null;
  return { id: topic.id, fileNumber: topic.fileNumber, title: topic.title };
}

export async function readExpedienteNav(pathname: string): Promise<ExpedienteNav | null> {
  const match = /^\/admin\/topics\/([^/]+)/.exec(pathname);
  if (!match) return null;
  return readExpedienteById(match[1]);
}

export async function readMunicipalOverview(): Promise<MunicipalOverview> {
  await requireAdministrator();
  const repo = getRepository();
  const [topics, census] = await Promise.all([repo.listAdminTopics(), repo.getMunicipalCensus()]);
  const closingSoon = topics
    .flatMap(({ topic }) => {
      if (topic.status !== "active" || !topic.endsOn) return [];
      const daysLeft = calendarDaysUntil(topic.endsOn);
      if (daysLeft === null || !isClosingSoon(daysLeft)) return [];
      return [
        {
          id: topic.id,
          fileNumber: topic.fileNumber,
          title: topic.title,
          endsOn: topic.endsOn,
          daysLeft,
        },
      ];
    })
    .sort((left, right) => left.daysLeft - right.daysLeft || left.title.localeCompare(right.title, "es"));

  const recent = topics
    .map(({ topic }) => ({
      id: topic.id,
      fileNumber: topic.fileNumber,
      title: topic.title,
      status: topic.status,
      updatedAt: topic.updatedAt,
    }))
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .slice(0, 5);

  return {
    activeConsultations: topics.filter(({ topic }) => topic.status === "active").length,
    blindCensus: census.blindCensus,
    votes: census.votes,
    pendingProposals: census.pendingProposals,
    closingSoon,
    recent,
  };
}

export async function readInstitutionProfile(): Promise<InstitutionProfile> {
  await requireAdministrator();
  return (await getRepository().readInstitutionProfile()) ?? emptyProfile();
}

export async function saveInstitutionProfile(input: InstitutionSettingsInput): Promise<InstitutionProfile> {
  await requireAdministrator();
  return getRepository().saveInstitutionProfile({
    officialName: input.officialName,
    coatOfArmsUrl: input.coatOfArmsUrl,
    electronicOfficeUrl: input.electronicOfficeUrl,
    registryUrl: input.registryUrl,
    privacyText: input.privacyText,
    updatedAt: null,
  });
}
