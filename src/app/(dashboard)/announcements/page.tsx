
"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send } from "lucide-react";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSend = async () => {
    if (!title || !message) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill out both the title and message fields.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "An unknown error occurred.");
      }

      toast({
        title: "Announcement Sent!",
        description: `"${title}" has been successfully posted.`,
      });
      setTitle("");
      setMessage("");

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to Send Announcement",
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Announcements"
        description="Create and send official server announcements."
      />

      <div className="grid gap-8 md:grid-cols-5">
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Create Announcement</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Server Maintenance"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Type your announcement here. You can use Markdown."
                  className="min-h-48"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <Button onClick={handleSend} disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                Send Announcement
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
            </CardHeader>
            <CardContent className="min-h-[340px]">
              {title || message ? (
                <div className="p-4 rounded-lg bg-secondary/50 border">
                  <h3 className="text-lg font-bold text-primary">{title || "Your Title Here"}</h3>
                  <Separator className="my-2" />
                  <p className="text-sm whitespace-pre-wrap">{message || "Your message will appear here..."}</p>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Preview of your announcement will appear here.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
