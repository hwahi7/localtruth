
"use client";

import * as React from "react";
import type { Claim, ClaimStatus } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { Timestamp } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/context/language-context";
import { ExplanationDialog } from "./explanation-dialog";
import { getSummary } from "@/app/actions";
import { Loader2 } from "lucide-react";

const statusConfig: Record<
  ClaimStatus,
  {
    color: string;
    bgColor: string;
    labelKey: "Verified" | "False" | "Inconclusive";
  }
> = {
  Verified: {
    color: "text-green-400",
    bgColor: "bg-green-900/30",
    labelKey: "Verified",
  },
  False: {
    color: "text-red-400",
    bgColor: "bg-red-900/30",
    labelKey: "False",
  },
  Inconclusive: {
    color: "text-yellow-400",
    bgColor: "bg-yellow-900/30",
    labelKey: "Inconclusive",
  },
};

function toDate(
  timestamp: Timestamp | { seconds: number; nanoseconds: number }
): Date {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return new Timestamp(timestamp.seconds, timestamp.nanoseconds).toDate();
}

export function ClaimListItem({ claim }: { claim: Claim }) {
  const { t } = useLanguage();
  const [_, setTick] = React.useState(0);
  const [displayContent, setDisplayContent] = React.useState(claim.content);
  const [isSummarizing, setIsSummarizing] = React.useState(false);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    async function summarizeContent() {
      if (claim.content.length > 150) {
        setIsSummarizing(true);
        try {
          const result = await getSummary(claim.content);
          setDisplayContent(result.summary);
        } catch (error) {
          // Fallback to original content if summarization fails
          setDisplayContent(claim.content);
        } finally {
          setIsSummarizing(false);
        }
      } else {
        setDisplayContent(claim.content);
      }
    }
    summarizeContent();
  }, [claim.content]);

  const detectedTimeAgo = claim.detectionTimestamp
    ? formatDistanceToNow(toDate(claim.detectionTimestamp), { addSuffix: true })
    : "";

  let currentStatus: ClaimStatus = claim.status;
  if (claim.confidenceScore > 0.7) {
    currentStatus = "Verified";
  }

  const currentStatusInfo = statusConfig[currentStatus] || statusConfig.Inconclusive;
  const statusText = t(`ClaimCard.status.${currentStatusInfo.labelKey}`);

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center gap-4 rounded-lg p-4 transition-colors hover:bg-white/5">
      <div className="flex-grow space-y-2 overflow-hidden w-full">
        <div className="flex items-center gap-3">
          <Badge
            className={cn(
              "border-0 px-2 py-0.5 text-xs font-semibold",
              currentStatusInfo.bgColor,
              currentStatusInfo.color
            )}
          >
            {statusText}
          </Badge>
          {isSummarizing ? (
            <div className="flex items-center gap-2 text-sm text-foreground/90">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Summarizing...</span>
            </div>
          ) : (
            <p className="text-sm text-foreground/90 truncate" title={claim.content}>{displayContent}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground pl-1">
          <div className="flex items-center gap-2 w-28">
            <Progress
              value={claim.confidenceScore * 100}
              className="h-1 w-full"
              aria-label={`${claim.confidenceScore * 100}% confidence`}
            />
            <span>{Math.round(claim.confidenceScore * 100)}%</span>
          </div>
          <span>&middot;</span>
          <span className="truncate max-w-xs">{claim.sourceUrls?.[0] || t("ClaimCard.unknownSource")}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
        <span className="text-xs text-muted-foreground w-20 text-right">
          {detectedTimeAgo}
        </span>
        <ExplanationDialog claim={claim}>
            <Button variant="outline" size="sm" className="border-primary/30 hover:bg-primary/10 hover:text-primary">
                View Details
            </Button>
        </ExplanationDialog>
      </div>
    </div>
  );
}
