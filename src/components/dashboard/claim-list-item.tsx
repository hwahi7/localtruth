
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

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const detectedTimeAgo = claim.detectionTimestamp
    ? formatDistanceToNow(toDate(claim.detectionTimestamp), { addSuffix: true })
    : "";

  const currentStatusInfo = statusConfig[claim.status] || statusConfig.Inconclusive;
  const statusText = t(`ClaimCard.status.${currentStatusInfo.labelKey}`);

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-lg p-4 transition-colors hover:bg-white/5">
      <div className="flex-grow space-y-2 overflow-hidden">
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
          <p className="text-sm text-foreground/90 truncate">{claim.content}</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground pl-1">
          <div className="w-20">
            <Progress
              value={claim.confidenceScore * 100}
              className="h-1"
              aria-label={`${claim.confidenceScore * 100}% confidence`}
            />
          </div>
          <span>{Math.round(claim.confidenceScore * 100)}%</span>
          <span>&middot;</span>
          <span className="truncate">{claim.sourceUrls?.[0] || t("ClaimCard.unknownSource")}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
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
