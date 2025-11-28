
"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Claim } from "@/lib/types";
import { useLanguage, type Language } from "@/context/language-context";
import { translateContent } from "@/app/actions";
import { Loader2 } from "lucide-react";

export function ExplanationDialog({
  children,
  claim,
}: {
  children: React.ReactNode;
  claim: Claim;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [translatedExplanation, setTranslatedExplanation] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { t, language, availableLanguages } = useLanguage();

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && claim.explanation) {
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
          <DialogDescription>
            {t('ExplanationDialog.description')}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <blockquote className="border-l-4 border-primary/50 pl-4 text-muted-foreground italic">
            "{claim.content}"
          </blockquote>

          <div className="pt-4">
            {isLoading ? (
                <div className="flex items-center justify-center h-20">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            ) : explanationToDisplay ? (
              <p className="text-base leading-relaxed text-foreground/90 font-light">{explanationToDisplay}</p>
            ) : (
              <p className="text-sm text-muted-foreground">{t('ExplanationDialog.notAvailable')}</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
