import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Clock,
  FolderKanban,
  ListTodo,
  Plus,
  Users,
} from "lucide-react";

import { getClientCount } from "@/lib/data/clients";
import { getProjectStatusCounts } from "@/lib/data/projects";
import {
  getRecentTasks,
  getTaskCount,
  getUpcomingTasks,
} from "@/lib/data/tasks";
import { getCurrentUserId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProjectStatusChart } from "@/components/dashboard/project-status-chart";
import { TaskList } from "@/components/dashboard/task-list";

export const metadata = { title: "Clients" };

export default async function DashboardPage() {
  const userId = await getCurrentUserId();

  // Every one of these is userId-scoped inside the data layer (aggregates and
  // relation-filtered lists — no N+1, no direct Prisma here). Fire them in
  // parallel; the dashboard is a fan-out of independent reads.
  const [clientCount, taskCount, projectStatus, recentTasks, upcomingTasks] =
    await Promise.all([
      getClientCount(userId),
      getTaskCount(userId),
      getProjectStatusCounts(userId),
      getRecentTasks(userId, 5),
      getUpcomingTasks(userId, 5),
    ]);

  // A brand-new account with nothing yet gets a focused welcome instead of a
  // grid of zeroes.
  const isEmpty =
    clientCount === 0 && projectStatus.total === 0 && taskCount === 0;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            An overview of your clients, projects, and tasks.
          </p>
        </div>
        {!isEmpty ? (
          <Button asChild variant="outline">
            <Link href="/clients">
              View clients <ArrowRight />
            </Link>
          </Button>
        ) : null}
      </div>

      {isEmpty ? (
        <EmptyState
          accent
          icon={Users}
          title="Welcome to Clarify"
          description="Add your first client to start tracking projects and tasks. Your dashboard fills in as you go."
          action={
            <Button asChild>
              <Link href="/clients/new">
                <Plus /> Add your first client
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Clients"
              value={clientCount}
              icon={<Users className="size-5" />}
            />
            <StatCard
              label="Projects"
              value={projectStatus.total}
              icon={<FolderKanban className="size-5" />}
            />
            <StatCard
              label="In progress"
              value={projectStatus.inProgress}
              icon={<Activity className="size-5" />}
            />
            <StatCard
              label="Tasks"
              value={taskCount}
              icon={<ListTodo className="size-5" />}
            />
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Projects by status</CardTitle>
              </CardHeader>
              <CardContent>
                <ProjectStatusChart
                  notStarted={projectStatus.notStarted}
                  inProgress={projectStatus.inProgress}
                  done={projectStatus.done}
                  total={projectStatus.total}
                />
              </CardContent>
            </Card>

            <div className="lg:col-span-3">
              <TaskList
                title="Upcoming"
                tasks={upcomingTasks}
                dateMode="due"
                emptyIcon={Clock}
                emptyText="No upcoming tasks with a due date."
              />
            </div>
          </div>

          <TaskList
            title="Recent tasks"
            tasks={recentTasks}
            dateMode="created"
            emptyIcon={ListTodo}
            emptyText="No tasks yet."
          />
        </>
      )}
    </div>
  );
}
