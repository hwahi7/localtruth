
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Shield } from "lucide-react";

export function RealTimeScanner() {
    return (
        <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <CardTitle>Real-Time Scanner</CardTitle>
                    <Badge variant="outline" className="border-green-400/50 bg-green-900/30 text-green-300">
                        Safe
                    </Badge>
                </div>
                <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Monitoring the webpage for misinformation...</span>
                </div>
            </div>
            
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
                <div className="w-full">
                    <span className="text-sm text-muted-foreground">Scanning Progress</span>
                    <Progress value={87} className="mt-2 h-2" />
                </div>
                <div className="flex flex-col items-center">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <Shield className="h-8 w-8 text-primary" />
                    </div>
                    <span className="mt-2 text-sm font-semibold">87%</span>
                </div>
            </div>
          </CardContent>
        </Card>
    )
}
