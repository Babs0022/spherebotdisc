"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  moderateChatMessage,
  ModerateChatMessageOutput,
} from "@/ai/flows/moderate-chat-messages";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  message: z.string().min(1, "Message cannot be empty."),
  serverRules: z.string().min(1, "Server rules cannot be empty."),
});

type FormValues = z.infer<typeof formSchema>;

const defaultServerRules = `1. Be respectful to all members. No hate speech, harassment, or personal attacks.
2. No spamming or excessive self-promotion.
3. Keep conversations in the appropriate channels.
4. No NSFW content.
5. Do not share personal information of others.`;

export default function ModerationPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ModerateChatMessageOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
      serverRules: defaultServerRules,
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setResult(null);
    try {
      const moderationResult = await moderateChatMessage(data);
      setResult(moderationResult);
    } catch (error) {
      console.error("Moderation failed:", error);
      toast({
        variant: "destructive",
        title: "Moderation Error",
        description: "Could not process the message. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="AI Moderation"
        description="Test chat messages against server rules using AI."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Moderation Tool</CardTitle>
            <CardDescription>
              Enter a message and the server rules to check for violations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message to Moderate</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter a user's chat message here..."
                          className="min-h-24"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="serverRules"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Server Rules</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter your server rules..."
                          className="min-h-40 text-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Moderate Message"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "transition-all",
            result?.violatesRules
              ? "border-destructive"
              : result
              ? "border-green-500"
              : ""
          )}
        >
          <CardHeader>
            <CardTitle>Moderation Result</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center text-center min-h-[500px]">
            {isLoading && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
            {!isLoading && !result && (
              <p className="text-muted-foreground">
                The AI's analysis will appear here.
              </p>
            )}
            {result && (
              <div className="flex flex-col items-center gap-4">
                {result.violatesRules ? (
                  <>
                    <ShieldAlert className="h-16 w-16 text-destructive" />
                    <Badge variant="destructive" className="text-lg">
                      Violation Detected
                    </Badge>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-16 w-16 text-green-500" />
                    <Badge className="text-lg bg-green-500 hover:bg-green-600">
                      Message is Safe
                    </Badge>
                  </>
                )}
                <p className="text-muted-foreground mt-2">
                  <span className="font-semibold text-foreground">Explanation:</span>{" "}
                  {result.explanation}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
