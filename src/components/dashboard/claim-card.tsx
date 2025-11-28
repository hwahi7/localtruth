
"use client";

import * as React from "react";
import type { Claim, ClaimStatus } from "@/lib/types";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ThumbsDown,
  ThumbsUp,
  XCircle,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ExplanationDialog } from "./explanation-dialog";
import { useFirestore } from "@/firebase";
import { doc, runTransaction, Timestamp } from "firebase/firestore";
import { formatDistanceToNow } from 'date-fns';
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { useLanguage } from "@/context/language-context";
import { translateContent } from "@/app/actions";

const statusConfig: Record<
  ClaimStatus,
  {
    icon: React.ElementType;
    color: string;
    bgColor: string;
    labelKey: 'Verified' | 'False' | 'Inconclusive';
  }
> = {
  Verified: {
    icon: CheckCircle2,
    color: "text-green-400",
    bgColor: "bg-green-900/30",
    labelKey: "Verified",
  },
  False: {
    icon: XCircle,
    color: "text-red-400",
    bgColor: "bg-red-900/30",
    labelKey: "False",
  },
  Inconclusive: {
    icon: AlertTriangle,
    color: "text-yellow-400",
    bgColor: "bg-yellow-900/30",
    labelKey: "Inconclusive",
  },
};

function toDate(timestamp: Timestamp | { seconds: number; nanoseconds: number }): Date {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return new Timestamp(timestamp.seconds, timestamp.nanoseconds).toDate();
}


export function ClaimCard({ claim }: { claim: Claim }) {
  const firestore = useFirestore();
  const { t, language, availableLanguages } = useLanguage();
  const [voted, setVoted] = React.useState<"up" | "down" | null>(null);
  const isMock = claim.id.startsWith('mock-');
  
  const [translatedContent, setTranslatedContent] = React.useState<string | null>(null);
  const [isTranslating, setIsTranslating] = React.useState(false);

  const [localUpvotes, setLocalUpvotes] = React.useState(claim.upvotes || 0);
  const [localDownvotes, setLocalDownvotes] = React.useState(claim.downvotes || 0);
  const [localConfidenceScore, setLocalConfidenceScore] = React.useState(claim.confidenceScore);

  const [_, setTick] = React.useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTick(prev => prev + 1);
    }, 60000); 
    return () => clearInterval(timer);
  }, []);
  
  React.useEffect(() => {
    setLocalUpvotes(claim.upvotes || 0);
    setLocalDownvotes(claim.downvotes || 0);
    setLocalConfidenceScore(claim.confidenceScore);
  }, [claim]);

  React.useEffect(() => {
    const translateClaimContent = async () => {
      const targetLanguageInfo = availableLanguages.find(lang => lang.code === language);
      if (claim.content && language !== claim.language && targetLanguageInfo && language !== 'en') {
        setIsTranslating(true);
        try {
          const result = await translateContent({
            originalText: claim.content,
            destinationLanguage: targetLanguageInfo.name,
          });
          setTranslatedContent(result.translatedContent);
        } catch (error) {
          console.error("Translation failed:", error);
          setTranslatedContent(claim.content);
        } finally {
          setIsTranslating(false);
        }
      } else {
        setTranslatedContent(claim.content);
      }
    };
    translateClaimContent();
  }, [claim.content, claim.language, language, availableLanguages]);


  const handleVote = async (voteType: "up" | "down") => {
    if (!firestore || isMock) return;
    const claimReference = doc(firestore, "claims", claim.id);
    const VOTE_WEIGHT = 0.01;

    try {
      const { newUpvotes, newDownvotes, newConfidence, newVoteStatus } = await runTransaction(firestore, async (transaction) => {
        const claimSnapshot = await transaction.get(claimReference);
        if (!claimSnapshot.exists()) {
            throw "Document does not exist!";
        }

        let upvotes = claimSnapshot.data().upvotes || 0;
        let downvotes = claimSnapshot.data().downvotes || 0;
        let confidence = claimSnapshot.data().confidenceScore || 0.5;
        let newVoteStatus: "up" | "down" | null = voted;

        if (voted === voteType) {
            if (voteType === 'up') upvotes--; else downvotes--;
            confidence += (voteType === 'up' ? -VOTE_WEIGHT : VOTE_WEIGHT);
            newVoteStatus = null;
        } else {
            if (voted === 'up') { upvotes--; confidence -= VOTE_WEIGHT; }
            if (voted === 'down') { downvotes--; confidence += VOTE_WEIGHT; }

            if (voteType === 'up') upvotes++; else downvotes++;
            confidence += (voteType === 'up' ? VOTE_WEIGHT : -VOTE_WEIGHT);
            newVoteStatus = voteType;
        }
        
        const finalConfidence = Math.max(0.01, Math.min(0.99, confidence));
        
        transaction.update(claimReference, {
            upvotes: upvotes,
            downvotes: downvotes,
            confidenceScore: finalConfidence,
        });

        return { newUpvotes: upvotes, newDownvotes: downvotes, newConfidence: finalConfidence, newVoteStatus };
      });

      setLocalUpvotes(newUpvotes);
      setLocalDownvotes(newDownvotes);
      setLocalConfidenceScore(newConfidence);
      setVoted(newVoteStatus);

    } catch (e) {
        console.error("Vote transaction failed: ", e);
        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: claimReference.path,
                operation: 'update',
            })
        );
    }
  };

  
  const verificationDuration = claim.lastUpdatedTimestamp && claim.detectionTimestamp
    ? Math.round((toDate(claim.lastUpdatedTimestamp).getTime() - toDate(claim.detectionTimestamp).getTime()) / 60000)
    : undefined;
  
  const detectedTimeAgo = claim.detectionTimestamp ? formatDistanceToNow(toDate(claim.detectionTimestamp), { addSuffix: true }) : '';


  const currentStatusInfo = statusConfig[claim.status];
  const StatusIcon = currentStatusInfo.icon;
  const statusText = t(`ClaimCard.status.${currentStatusInfo.labelKey}`);
  const displayContent = translatedContent || claim.content;

  return (
    <TooltipProvider>
      <Card className="flex flex-col border-primary/20 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{claim.sourceUrls?.[0] || t('ClaimCard.unknownSource')}</span>
            {detectedTimeAgo && <span>{detectedTimeAgo}</span>}
          </div>
        </CardHeader>
        <CardContent className="flex-grow">
          {isTranslating ? (
            <div className="flex items-center justify-center h-10">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : (
            <CardTitle className="text-lg leading-snug font-light text-foreground/90">{displayContent}</CardTitle>
          )}
        </CardContent>
        <CardFooter className="flex-col items-start gap-4">
          <div className="w-full space-y-2">
            <div className="flex items-center gap-2">
              <Badge
                className={cn(
                  "flex items-center gap-1.5 border-0 px-2.5 py-1 text-sm font-semibold",
                  currentStatusInfo.bgColor,
                  currentStatusInfo.color
                )}
              >
                <StatusIcon className="h-4 w-4" />
                <span>{statusText}</span>
              </Badge>
              {verificationDuration !== undefined && verificationDuration >= 0 && (
                <Badge
                  variant="outline"
                  className="gap-1.5 border-brand-accent/50 bg-brand-accent/10 text-brand-accent"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {t('ClaimCard.verifiedIn', { minutes: verificationDuration })}
                </Badge>
              )}
            </div>
            <div className="space-y-1 pt-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{t('ClaimCard.confidenceScore')}</span>
                <span>{Math.round(localConfidenceScore * 100)}%</span>
              </div>
              <Progress value={localConfidenceScore * 100} aria-label={`${localConfidenceScore * 100}% confidence`} />
            </div>
          </div>
          <div className="w-full flex justify-between items-center pt-2">
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isMock}
                    className={cn("gap-1.5 text-muted-foreground", voted === "up" && "bg-green-500/10 text-green-400 hover:bg-green-500/20 hover:text-green-300")}
                    onClick={() => handleVote("up")}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    {localUpvotes}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isMock ? <p>{t('ClaimCard.cannotVoteOnMock')}</p> : <p>{t('ClaimCard.communityAgreesTooltip')}</p>}
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isMock}
                    className={cn("gap-1.5 text-muted-foreground", voted === "down" && "bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300")}
                    onClick={() => handleVote("down")}
                  >
                    <ThumbsDown className="h-4 w-4" />
                    {localDownvotes}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                   {isMock ? <p>{t('ClaimCard.cannotVoteOnMock')}</p> : <p>{t('ClaimCard.communityDisagreesTooltip')}</p>}
                </TooltipContent>
              </Tooltip>
            </div>
            <ExplanationDialog claim={claim}>
              <Button variant="outline" className="border-primary/30 hover:bg-primary/10 hover:text-primary">{t('ClaimCard.explainButton')}</Button>
            </ExplanationDialog>
          </div>
        </CardFooter>
      </Card>
    </TooltipProvider>
  );
}
