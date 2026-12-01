import type { MotivoConsulta } from "@/generated/prisma/enums";

export const ETIQUETA_MOTIVO: Record<MotivoConsulta, string> = {
  COMUNIDAD: "Comunidad",
  EVENTO: "Evento",
  ALIANZA: "Alianza",
  OTRA: "Consulta general",
};

export const MOTIVOS_CONSULTA = Object.keys(ETIQUETA_MOTIVO) as MotivoConsulta[];
