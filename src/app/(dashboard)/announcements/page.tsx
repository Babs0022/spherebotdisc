
"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

const pastAnnouncements = [
  {
    title: "Server Maintenance",
    date: "2024-07-20",
    status: "Sent",
  },
  {
    title: "New Game Night!",
    date: "2024-07-18",
    status: "Sent",
  },
  {
    title: "Community Poll",
    date: "2024-07-15",
    status: "Sent",
  },
];

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const { toast } = useToast();

  const handleSend = () => {
    if (!title || !message) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please fill out both the title and message fields.",
      });
      return;
    }
    // Logic to send announcement
    toast({
      title: "Announcement Sent!",
      description: `"${title}" has been posted.`,
    });
    setTitle("");
    setMessage("");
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
                />
              </div>
              <Button onClick={handleSend}><Send />Send Announcement</Button>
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
      
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Past Announcements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pastAnnouncements.map((ann, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{ann.title}</TableCell>
                  <TableCell>{ann.date}</TableCell>
                  <TableCell><Badge variant="secondary">{ann.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
