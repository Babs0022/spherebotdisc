
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Activity, Ticket, Users, MessageSquarePlus } from "lucide-react";

const stats = [
  { title: "Active Tickets", value: "12", icon: Ticket },
  { title: "Total Members", value: "1,204", icon: Users },
  { title: "Moderation Actions", value: "87", icon: Activity },
  { title: "New Invites (24h)", value: "5", icon: MessageSquarePlus },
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
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            <p>Real-time activity log will be displayed here in the future.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
