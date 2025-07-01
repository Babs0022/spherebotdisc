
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
      description: `${category} settings have been updated.`,
    });
  };

  return (
    <>
      <PageHeader
        title="Settings"
        description="Configure and manage your bot's features."
      />

      <Tabs defaultValue="verification" className="w-full">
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
                    New members must complete a verification step to get access.
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="space-y-2">
                <Label htmlFor="verification-role">Verification Role</Label>
                <Select>
                  <SelectTrigger id="verification-role">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="verified">Verified Member</SelectItem>
                    <SelectItem value="community">Community</SelectItem>
                    <SelectItem value="newbie">Newbie</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">This role is assigned after successful verification.</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleSave("Verification")}>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="roles">
          <Card>
            <CardHeader>
              <CardTitle>Automated Role Assignment</CardTitle>
              <CardDescription>
                Assign roles automatically based on user actions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="flex items-center space-x-4 rounded-md border p-4">
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    Assign Roles on Reaction
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Let users get roles by reacting to a specific message.
                  </p>
                </div>
                <Switch />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reaction-message">Reaction Message ID</Label>
                <Input id="reaction-message" placeholder="Enter message ID"/>
              </div>
              <div className="space-y-2">
                <Label>Reaction Role Mapping</Label>
                <div className="flex items-center gap-2">
                  <Input placeholder="Emoji (e.g., ✅)" className="w-24"/>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gamer">Gamer</SelectItem>
                      <SelectItem value="developer">Developer</SelectItem>
                      <SelectItem value="designer">Designer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleSave("Role Assignment")}>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="games">
          <Card>
            <CardHeader>
              <CardTitle>Interactive Games</CardTitle>
              <CardDescription>
                Manage interactive games for community engagement.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Label>Enabled Games</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="tic-tac-toe" defaultChecked />
                  <Label htmlFor="tic-tac-toe">Tic-Tac-Toe</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="trivia" defaultChecked />
                  <Label htmlFor="trivia">Trivia</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="connect-four" />
                  <Label htmlFor="connect-four">Connect Four</Label>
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
