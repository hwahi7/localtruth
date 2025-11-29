import { Timestamp } from "firebase/firestore";

export type ClaimStatus = "Verified" | "False" | "Inconclusive";

export type ExplanationComment = {
  userId: string;
  username: string;
  comment: string;
  timestamp: Timestamp;
};

export type Claim = {
  id: string;
  content: string;
  sourceUrls: string[];
  detectionTimestamp: Timestamp;
  lastUpdatedTimestamp: Timestamp;
  status: ClaimStatus;
  confidenceScore: number;
  language: string;
  explanation?: string;
  upvotes?: number;
  downvotes?: number;
  explanationUpvotes?: number;
  explanationDownvotes?: number;
  explanationComments?: ExplanationComment[];
};
