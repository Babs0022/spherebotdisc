
"use client";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();

  const handleSave = (category: string) => {
    toast({
      title: "Settings Saved",
      description: `${category} settings have been updated. Note: some features are now managed via bot commands.`,
    });
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure and manage your bot's features."
      />

      <Tabs defaultValue="roles" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="verification">Member Verification</TabsTrigger>
          <TabsTrigger value="roles">Role Assignment</TabsTrigger>
          <TabsTrigger value="games">Games</TabsTrigger>
        </TabsList>
        
        <TabsContent value="verification">
          <Card>
            <CardHeader>
              <CardTitle>Member Verification</CardTitle>
              <CardDescription>
                Set up rules for verifying new members when they join.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-4 rounded-md border p-4">
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Enable Member Verification
                  </p>
                  <p className="text-sm text-muted-foreground">
                    This feature is not yet available via the dashboard. Advanced verification may require a future database integration.
                  </p>
                </div>
                <Switch disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="verification-role">Verification Role</Label>
                <Select disabled>
                  <SelectTrigger id="verification-role">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Roles will be loaded from your server */}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">This role is assigned after successful verification.</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled onClick={() => handleSave("Verification")}>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>Automated Role Assignment</CardTitle>
              <CardDescription>
                Reaction Roles are now managed via the `/reaction-role` bot command.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="flex items-center space-x-4 rounded-md border p-4">
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Assign Roles on Reaction
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Use the `/reaction-role add` command in your server to link a message, emoji, and role.
                  </p>
                </div>
                <Switch disabled checked />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reaction-message">Reaction Message ID</Label>
                <Input id="reaction-message" placeholder="Enter message ID" disabled/>
              </div>
              <div className="space-y-2">
                <Label>Reaction Role Mapping</Label>
                <div className="flex items-center gap-2">
                  <Input placeholder="Emoji" className="w-24" disabled/>
                  <Select disabled>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                       {/* Roles will be loaded from your server */}
                    </SelectContent>
                  </Select>
                </div>
                 <p className="text-xs text-muted-foreground">Use `/reaction-role add [message_id] [emoji] [role]`</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled onClick={() => handleSave("Role Assignment")}>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="games">
          <Card>
            <CardHeader>
              <CardTitle>Interactive Games</CardTitle>
              <CardDescription>
                Enable or disable games for your server.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Label>Enabled Games</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="coinflip" disabled checked />
                  <Label htmlFor="coinflip">Coin Flip</Label>
                </div>
                 <div className="flex items-center space-x-2">
                  <Checkbox id="rolldice" disabled checked />
                  <Label htmlFor="rolldice">Roll Dice</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="meme" disabled checked />
                  <Label htmlFor="meme">Meme Generator</Label>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleSave("Games")}>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

      </Tabs>
    </>
  );
}
