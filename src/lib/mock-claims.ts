
import { Timestamp } from "firebase/firestore";
import type { Claim } from "./types";

const now = new Date();
const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000);
const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

export const mockClaims: Claim[] = [
  {
    id: "mock-1",
    content: "Official city sources confirm plans to introduce a four-day work week for all municipal employees starting next quarter.",
    sourceUrls: ["official-city-gazette.gov"],
    detectionTimestamp: Timestamp.fromDate(fifteenMinutesAgo),
    lastUpdatedTimestamp: Timestamp.fromDate(fiveMinutesAgo),
    status: "Verified",
    confidenceScore: 0.98,
    language: "en",
    explanation: "This claim was verified against the official city council records published this morning. The resolution was passed with a clear majority and is scheduled for implementation as stated.",
    upvotes: 256,
    downvotes: 3,
  },
  {
    id: "mock-2",
    content: "A viral video on social media claims that lemons are more effective than standard cleaning products for disinfecting surfaces.",
    sourceUrls: ["viral-videos.net"],
    detectionTimestamp: Timestamp.fromDate(oneHourAgo),
    lastUpdatedTimestamp: Timestamp.fromDate(fifteenMinutesAgo),
    status: "False",
    confidenceScore: 0.92,
    language: "en",
    explanation: "While lemons have mild acidic properties, multiple scientific studies and health organizations have confirmed they do not meet the criteria for a disinfectant capable of eliminating harmful pathogens like bacteria and viruses. The claim is a popular but inaccurate 'life hack'.",
    upvotes: 42,
    downvotes: 189,
  },
  {
    id: "mock-3",
    content: "Rumors are spreading on local forums about a famous movie star secretly buying property in the quiet town of Springfield.",
    sourceUrls: ["community-forum.org"],
    detectionTimestamp: Timestamp.fromDate(threeHoursAgo),
    lastUpdatedTimestamp: Timestamp.fromDate(oneHourAgo),
    status: "Inconclusive",
    confidenceScore: 0.40,
    language: "en",
    explanation: "There is no credible evidence to support this claim. Public property records show no recent transactions under the celebrity's name or known associates. The origin is a single anonymous forum post without any verifiable sources.",
    upvotes: 78,
    downvotes: 12,
  },
  {
    id: "mock-4",
    content: "Le jus de betterave peut améliorer les performances sportives de 15% selon une nouvelle étude.",
    sourceUrls: ["sante-et-bien-etre.fr"],
    detectionTimestamp: Timestamp.fromDate(yesterday),
    lastUpdatedTimestamp: Timestamp.fromDate(threeHoursAgo),
    status: "Verified",
    confidenceScore: 0.85,
    language: "fr",
    explanation: "Plusieurs études évaluées par des pairs ont démontré que les nitrates contenus dans le jus de betterave peuvent améliorer l'efficacité musculaire et l'endurance, bien que l'amélioration de 15% soit à l'extrémité supérieure des résultats observés. L'allégation est largement étayée par des preuves scientifiques.",
    upvotes: 150,
    downvotes: 25,
  },
    {
    id: "mock-5",
    content: "Ein neu entdecktes Bakterium im Marianengraben kann Plastik in wenigen Tagen zersetzen.",
    sourceUrls: ["wissenschaft-aktuell.de"],
    detectionTimestamp: Timestamp.fromDate(twoDaysAgo),
    lastUpdatedTimestamp: Timestamp.fromDate(yesterday),
    status: "False",
    confidenceScore: 0.95,
    language: "de",
    explanation: "While research into plastic-degrading bacteria is ongoing, no known organism can break down common plastics in a matter of days. This claim significantly exaggerates current scientific findings. The original source appears to be a misinterpretation of a preliminary lab study.",
    upvotes: 95,
    downvotes: 210,
  },
  {
    id: "mock-6",
    content: "Una cadena de mensajes de WhatsApp afirma que se cancelarán las próximas elecciones locales.",
    sourceUrls: ["whatsapp-forward"],
    detectionTimestamp: Timestamp.fromDate(oneHourAgo),
    lastUpdatedTimestamp: Timestamp.fromDate(fiveMinutesAgo),
    status: "Inconclusive",
    confidenceScore: 0.35,
    language: "es",
    explanation: "No official sources have announced a cancellation of local elections. The claim originates from an unverified chain message and lacks credible evidence. Electoral commissions have not released any such statement.",
    upvotes: 33,
    downvotes: 5,
  }
];
