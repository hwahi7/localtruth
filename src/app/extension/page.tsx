
"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useLanguage } from "@/context/language-context";
import extensionFile from "public/extension.crx";

export default function ExtensionPage() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-headline text-3xl font-bold tracking-tight">
          {t('ExtensionPage.title')}
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          {t('ExtensionPage.description')}
        </p>
        <div className="flex items-center gap-4 mt-4">
          <Button asChild>
            <a href={extensionFile} download="localtruth-extension.crx">
              <Download className="mr-2 h-4 w-4" />
              {t('ExtensionPage.installButton')}
            </a>
          </Button>
        </div>
      </header>
    </div>
  );
}
