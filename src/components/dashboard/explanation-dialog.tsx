
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Claim, ExplanationComment } from "@/lib/types";
import { useLanguage } from "@/context/language-context";
import { translateContent } from "@/app/actions";
import { Loader2, ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import { Separator } from "../ui/separator";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useUser, useFirestore } from "@/firebase";
import { doc, updateDoc, arrayUnion, Timestamp, runTransaction } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { formatDistanceToNow } from "date-fns";

export function ExplanationDialog({
  children,
  claim,
}: {
  children: React.ReactNode;
  claim: Claim;
}) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = React.useState(false);
  const [translatedExplanation, setTranslatedExplanation] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { t, language, availableLanguages } = useLanguage();
  const [newComment, setNewComment] = React.useState("");
  const [isSubmittingComment, setIsSubmittingComment] = React.useState(false);
  const [comments, setComments] = React.useState(claim.explanationComments || []);
  const [feedbackVote, setFeedbackVote] = React.useState<"up" | "down" | null>(null);

  const [upvotes, setUpvotes] = React.useState(claim.explanationUpvotes || 0);
  const [downvotes, setDownvotes] = React.useState(claim.explanationDownvotes || 0);


  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setComments(claim.explanationComments || []);
      setUpvotes(claim.explanationUpvotes || 0);
      setDownvotes(claim.explanationDownvotes || 0);
      
      if (claim.explanation) {
        setTranslatedExplanation(null);
        const targetLanguageDetails = availableLanguages.find(lang => lang.code === language);
        if (language !== 'en' && targetLanguageDetails) {
          setIsLoading(true);
          translateContent({
            originalText: claim.explanation,
            destinationLanguage: targetLanguageDetails.name,
          }).then(result => {
            setTranslatedExplanation(result.translatedContent);
            setIsLoading(false);
          }).catch(() => {
            setTranslatedExplanation(claim.explanation || null);
            setIsLoading(false);
          });
        } else {
          setTranslatedExplanation(claim.explanation || null);
        }
      }
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user || !firestore) return;

    setIsSubmittingComment(true);
    const claimRef = doc(firestore, "claims", claim.id);
    const commentToAdd: ExplanationComment = {
      userId: user.uid,
      username: user.displayName || user.email || "Anonymous",
      comment: newComment,
      timestamp: Timestamp.now(),
    };

    try {
      await updateDoc(claimRef, {
        explanationComments: arrayUnion(commentToAdd)
      });
      setComments(prev => [...prev, commentToAdd]);
      setNewComment("");
    } catch (error) {
      console.error("Error submitting comment:", error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleFeedbackVote = async (voteType: "up" | "down") => {
    if (!firestore || !user || claim.id.startsWith('mock-')) return;
    const claimRef = doc(firestore, "claims", claim.id);

    await runTransaction(firestore, async (transaction) => {
      const claimDoc = await transaction.get(claimRef);
      if (!claimDoc.exists()) {
        throw "Document does not exist!";
      }

      let currentUpvotes = claimDoc.data().explanationUpvotes || 0;
      let currentDownvotes = claimDoc.data().explanationDownvotes || 0;
      
      if (feedbackVote === voteType) {
        // Un-voting
        if (voteType === 'up') currentUpvotes--; else currentDownvotes--;
        setFeedbackVote(null);
      } else {
        // Changing vote or voting for the first time
        if (feedbackVote === 'up') currentUpvotes--;
        if (feedbackVote === 'down') currentDownvotes--;
        
        if (voteType === 'up') currentUpvotes++; else currentDownvotes++;
        setFeedbackVote(voteType);
      }

      transaction.update(claimRef, { 
        explanationUpvotes: currentUpvotes,
        explanationDownvotes: currentDownvotes
      });

      setUpvotes(currentUpvotes);
      setDownvotes(currentDownvotes);
    });
  };

  const explanationToDisplay = translatedExplanation || claim.explanation;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-xl bg-card/80 backdrop-blur-lg border-primary/20">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl text-primary">
            {t('ExplanationDialog.title')}
          </DialogTitle>
        </DialogHeader>
        <div className="py-2 space-y-6 max-h-[80vh] overflow-y-auto pr-4">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-muted-foreground">Claim</h4>
             <blockquote className="text-foreground/90">
              "{claim.content}"
            </blockquote>
          </div>

          <Separator />

          <div className="space-y-4">
             <h4 className="text-sm font-semibold text-muted-foreground">AI Analysis</h4>
            {isLoading ? (
                <div className="flex items-center justify-center h-24">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            ) : explanationToDisplay ? (
              <>
                <p className="text-base leading-relaxed text-foreground/90 font-light">{explanationToDisplay}</p>
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-xs text-muted-foreground">Was this explanation helpful?</span>
                  <Button variant="ghost" size="icon" className={cn("h-7 w-7", feedbackVote === 'up' && "bg-green-500/20 text-green-400")} onClick={() => handleFeedbackVote('up')}>
                    <ThumbsUp className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium">{upvotes}</span>
                  <Button variant="ghost" size="icon" className={cn("h-7 w-7", feedbackVote === 'down' && "bg-red-500/20 text-red-400")} onClick={() => handleFeedbackVote('down')}>
                    <ThumbsDown className="h-4 w-4" />
                  </Button>
                   <span className="text-sm font-medium">{downvotes}</span>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">{t('ExplanationDialog.notAvailable')}</p>
            )}
          </div>

           <Separator />

            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Community Comments
              </h4>

              {user && (
                <form onSubmit={handleCommentSubmit} className="space-y-2">
                  <Textarea 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a public comment..."
                    className="bg-background/50"
                  />
                  <Button type="submit" size="sm" disabled={isSubmittingComment || !newComment.trim()}>
                    {isSubmittingComment && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Comment
                  </Button>
                </form>
              )}

              <div className="space-y-4">
                {comments.length > 0 ? (
                  comments.slice().sort((a,b) => b.timestamp.seconds - a.timestamp.seconds).map((comment, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{comment.username.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold">{comment.username}</span>
                          <span className="text-muted-foreground">{formatDistanceToNow(comment.timestamp.toDate(), { addSuffix: true })}</span>
                        </div>
                        <p className="text-sm text-foreground/90">{comment.comment}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-4">No comments yet. Be the first to share your thoughts!</p>
                )}
              </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
