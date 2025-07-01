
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
import { Badge } from "@/components/ui/badge";
import { Activity, Ticket, Users, MessageSquarePlus } from "lucide-react";

const stats = [
  { title: "Active Tickets", value: "12", icon: Ticket },
  { title: "Total Members", value: "1,204", icon: Users },
  { title: "Moderation Actions", value: "87", icon: Activity },
  { title: "New Invites (24h)", value: "5", icon: MessageSquarePlus },
];

const recentActivities = [
  {
    action: "New support ticket",
    details: "#1025 by @user_a",
    status: "Open",
    time: "2m ago",
  },
  {
    action: "Member verified",
    details: "@user_c joined",
    status: "Success",
    time: "5m ago",
  },
  {
    action: "Moderation action",
    details: "Message deleted in #general",
    status: "Completed",
    time: "15m ago",
  },
  {
    action: "Announcement sent",
    details: "'Server Maintenance'",
    status: "Sent",
    time: "1h ago",
  },
  {
    action: "Role assigned",
    details: "@user_d given 'Verified'",
    status: "Success",
    time: "2h ago",
  },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of your bot's activity."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivities.map((activity, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{activity.action}</TableCell>
                  <TableCell>{activity.details}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{activity.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {activity.time}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
