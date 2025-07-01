
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Activity, Ticket, Users, UserPlus, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  totalMembers: number;
  activeTickets: number;
  totalInvites: number;
  moderationActions: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const botApiUrl = process.env.NEXT_PUBLIC_BOT_API_URL || 'http://localhost:3001/api/dashboard-stats';
        const response = await fetch(botApiUrl);
        if (!response.ok) {
          throw new Error('Failed to fetch stats from bot API');
        }
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
         setStats({ // Set default stats on error
          totalMembers: 0,
          activeTickets: 0,
          totalInvites: 0,
          moderationActions: 'N/A'
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { title: "Total Members", value: stats?.totalMembers, icon: Users, loading: isLoading },
    { title: "Active Tickets", value: stats?.activeTickets, icon: Ticket, loading: isLoading },
    { title: "Total Invites", value: stats?.totalInvites, icon: UserPlus, loading: isLoading },
    { title: "Moderation Actions", value: stats?.moderationActions, icon: ShieldCheck, loading: isLoading },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="An overview of your bot's activity."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {stat.loading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{stat.value ?? 'N/A'}</div>}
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
            <p>Real-time activity data will be displayed here once connected to your bot.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
