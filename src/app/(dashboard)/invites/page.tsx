
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowUpRight, Trophy, Users } from "lucide-react";

const invites = [
  { invitedBy: "stellar_gazer", invitedUser: "cosmic_dreamer", date: "2024-07-21" },
  { invitedBy: "captain_code", invitedUser: "pixel_pioneer", date: "2024-07-21" },
  { invitedBy: "stellar_gazer", invitedUser: "nova_rider", date: "2024-07-20" },
  { invitedBy: "design_diva", invitedUser: "font_fanatic", date: "2024-07-19" },
  { invitedBy: "captain_code", invitedUser: "bug_basher", date: "2024-07-19" },
  { invitedBy: "stellar_gazer", invitedUser: "galaxy_hopper", date: "2024-07-18" },
];

export default function InvitesPage() {
  return (
    <>
      <PageHeader
        title="Invite Tracker"
        description="Monitor server invites and user referrals."
      />
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invites</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-muted-foreground">+15 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Inviter</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">@stellar_gazer</div>
            <p className="text-xs text-muted-foreground">28 total invites</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89%</div>
            <p className="text-xs text-muted-foreground">
              Percentage of invites that resulted in a join.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Invites</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invited By</TableHead>
                <TableHead>Invited User</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invites.map((invite, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://placehold.co/100x100.png?text=${invite.invitedBy[0]}`}
                          alt={invite.invitedBy}
                        />
                        <AvatarFallback>{invite.invitedBy[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">@{invite.invitedBy}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://placehold.co/100x100.png?text=${invite.invitedUser[0]}`}
                          alt={invite.invitedUser}
                        />
                        <AvatarFallback>{invite.invitedUser[0].toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">@{invite.invitedUser}</span>
                    </div>
                  </TableCell>
                  <TableCell>{invite.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
