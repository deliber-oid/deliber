/** Parámetros publicados del cálculo. Coinciden con analytics/app/pipeline.py y analytics/app/main.py. */
export const ANALYTICAL_PARAMETERS = {
  version: "agora-analytics 0.1.0",
  algorithm: "Reducción PCA a dos componentes y agrupamiento K-Means",
  bridge: "Consenso transversal: más del 65 % de apoyo simultáneo en todos los grupos",
  conflict: "Conflicto: polarización superior al 75 % en sentidos opuestos, o divergencia de medias de al menos 1 punto",
  neutral: "Neutra: abstención igual o superior al 40 %, o ausencia de posicionamiento claro",
  sample: "Muestra mínima: 10 participantes con votos cruzados y 3 afirmaciones con votos",
} as const;
