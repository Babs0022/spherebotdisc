
"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowUpRight, Trophy, Users, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface InviteStats {
  totalInvites: number;
  topInviter: {
    username: string;
    invites: number;
  };
  conversionRate: string;
}

export default function InvitesPage() {
  const [stats, setStats] = useState<InviteStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const botApiUrl = process.env.NEXT_PUBLIC_BOT_API_URL || 'http://localhost:3001/api/invite-stats';
        const response = await fetch(botApiUrl);
        if (!response.ok) {
          throw new Error('Failed to fetch stats from bot API');
        }
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Error fetching invite stats:", error);
        // Set stats to a default state on error to avoid showing loaders forever
        setStats({
          totalInvites: 0,
          topInviter: { username: "N/A", invites: 0 },
          conversionRate: "N/A",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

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
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{stats?.totalInvites ?? 'N/A'}</div>}
            <p className="text-xs text-muted-foreground">Across all active invites</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Inviter</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{stats?.topInviter.username ?? 'N/A'}</div>}
             <p className="text-xs text-muted-foreground">
               {isLoading ? <Skeleton className="h-4 w-1/4 mt-1" /> : `${stats?.topInviter.invites ?? 0} successful invites`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{stats?.conversionRate ?? 'N/A'}</div>}
            <p className="text-xs text-muted-foreground">
              Data not available
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Invites</CardTitle>
        </CardHeader>
        <CardContent>
           <div className="flex items-center justify-center h-48 text-muted-foreground">
            <p>Recent invite data will be displayed here once connected to your bot.</p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
