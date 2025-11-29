
"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { processTextForMisinformation, translateContent } from "@/app/actions";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useFirestore, addDocumentNonBlocking } from "@/firebase";
import { collection, Timestamp } from "firebase/firestore";
import type { Claim, ClaimStatus } from "@/lib/types";
import { useLanguage } from "@/context/language-context";

const initialFormState = {
  status: "",
  result: null,
  originalContent: "",
  error: null,
};

function CheckButton() {
  const { pending } = useFormStatus();
  const { t } = useLanguage();
  return (
    <Button type="submit" disabled={pending} className="bg-primary/90 hover:bg-primary text-primary-foreground">
      {pending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Send className="mr-2 h-4 w-4" />
      )}
      {t('MisinformationChecker.buttonText')}
    </Button>
  );
}

export function MisinformationChecker() {
  const [formState, formAction] = useActionState(
    processTextForMisinformation,
    initialFormState
  );
  const firestore = useFirestore();
  const [inputText, setInputText] = useState('');
  const { t, language, availableLanguages } = useLanguage();
  const [translatedReason, setTranslatedReason] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    if (formState.status === 'success' && formState.result && formState.originalContent) {
      if (firestore) {
        const claimsRepo = collection(firestore, "claims");
        const analysis = formState.result;
        
        let claimOutcome: ClaimStatus;
        let confidence = analysis.likelihoodScore;
        const VERIFIED_THRESHOLD = 0.7;
        const INCONCLUSIVE_THRESHOLD = 0.5;

        if (confidence > VERIFIED_THRESHOLD) {
          claimOutcome = "Verified";
        } else if (analysis.isMisleading) {
          claimOutcome = confidence > INCONCLUSIVE_THRESHOLD ? "False" : "Inconclusive";
        } else {
          claimOutcome = "Inconclusive";
        }
        
        const newClaimPayload: Omit<Claim, "id"> = {
            content: formState.originalContent,
            sourceUrls: ['User Input via Simulator'],
            detectionTimestamp: Timestamp.now(),
            lastUpdatedTimestamp: Timestamp.now(),
            status: claimOutcome,
            confidenceScore: confidence,
            language: "en", 
            upvotes: 0,
            downvotes: 0,
            explanation: analysis.analysis, 
        };

        addDocumentNonBlocking(claimsRepo, newClaimPayload);
      }
      
      const targetLang = availableLanguages.find(lang => lang.code === language);
      if (language !== 'en' && targetLang && formState.result.analysis) {
        setIsTranslating(true);
        translateContent({
          originalText: formState.result.analysis,
          destinationLanguage: targetLang.name,
        }).then(translationResult => {
          setTranslatedReason(translationResult.translatedContent);
          setIsTranslating(false);
        }).catch(() => {
          setTranslatedReason(formState.result.analysis || null);
          setIsTranslating(false);
        });
      } else {
        setTranslatedReason(formState.result.analysis);
      }

      setInputText('');
    }
  }, [formState, firestore, language, availableLanguages]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  }
  
  const getDisplayError = () => {
    if (!formState?.status || formState.status === 'success') return null;

    if (formState.status === 'error_api' && formState.error) {
        return formState.error;
    }

    if (formState.status === 'error_validation' && formState.error) {
      return formState.error;
    }
    
    return t('MisinformationChecker.errorApi');
  };

  const displayError = getDisplayError();

  const reasonForDisplay = translatedReason || (isTranslating ? null : formState.result?.analysis);
  const confidenceForDisplay = formState.result ? formState.result.likelihoodScore : 0;


  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <Textarea
          name="text"
          placeholder={t('MisinformationChecker.placeholder')}
          rows={5}
          value={inputText}
          onChange={handleInputChange}
          className="bg-background/50 focus:bg-background"
        />
        {displayError && (
             <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t('MisinformationChecker.alert.errorTitle') || 'Analysis Error'}</AlertTitle>
              <AlertDescription>
                {displayError}
              </AlertDescription>
            </Alert>
        )}
        <CheckButton />
      </form>

      {formState?.result && formState.status === 'success' && (
        <>
          {formState.result.isMisleading ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>{t('MisinformationChecker.alert.potentialMisinformation')}</AlertTitle>
              <AlertDescription>
                <p className="font-semibold">{t('MisinformationChecker.alert.confidence')}: {Math.round(confidenceForDisplay * 100)}%</p>
                {isTranslating ? (
                  <div className="flex items-center gap-2 mt-1">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('MisinformationChecker.translatingReason')}</span>
                  </div>
                ) : (
                  <p>
                    <strong>{t('MisinformationChecker.alert.reason')}:</strong> {reasonForDisplay}
                  </p>
                )}
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-green-400/50 text-green-300 dark:border-green-400 [&>svg]:text-green-400">
               <CheckCircle2 className="h-4 w-4" />
              <AlertTitle>{t('MisinformationChecker.alert.noMisinformation')}</AlertTitle>
              <AlertDescription>
                 <p className="font-semibold">{t('MisinformationChecker.alert.confidence')}: {Math.round(confidenceForDisplay * 100)}%</p>
                {isTranslating ? (
                  <div className="flex items-center gap-2 mt-1">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t('MisinformationChecker.translatingReason')}</span>
                  </div>
                ) : (
                  <p>
                    <strong>{t('MisinformationChecker.alert.reason')}:</strong> {reasonForDisplay}
                  </p>
                )}
              </AlertDescription>
            </Alert>
          )}
        </>
      )}
    </div>
  );
}
