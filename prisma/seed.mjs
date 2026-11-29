import { PrismaClient } from "@prisma/client";

if (process.env.NODE_ENV === "production") {
  throw new Error("The development seed cannot run when NODE_ENV=production.");
}

const db = new PrismaClient();

const seed = async () => {
  await db.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email: "demo@devflow.local" },
      update: { name: "DevFlow Demo" },
      create: {
        id: "seed-user",
        name: "DevFlow Demo",
        email: "demo@devflow.local",
        emailVerified: true,
      },
    });

    const workspace = await tx.workspace.upsert({
      where: { slug: "demo-workspace" },
      update: { name: "Demo Workspace", deletedAt: null },
      create: {
        id: "seed-workspace",
        name: "Demo Workspace",
        slug: "demo-workspace",
      },
    });

    await tx.workspaceMember.upsert({
      where: {
        workspaceId_userId: {
          workspaceId: workspace.id,
          userId: user.id,
        },
      },
      update: { role: "OWNER" },
      create: {
        workspaceId: workspace.id,
        userId: user.id,
        role: "OWNER",
      },
    });

    const project = await tx.project.upsert({
      where: { id: "seed-project" },
      update: {
        workspaceId: workspace.id,
        name: "DevFlow Launch",
        description: "A small project for validating the development workflow.",
        status: "ACTIVE",
        createdById: user.id,
      },
      create: {
        id: "seed-project",
        workspaceId: workspace.id,
        name: "DevFlow Launch",
        description: "A small project for validating the development workflow.",
        status: "ACTIVE",
        createdById: user.id,
      },
    });

    await tx.task.upsert({
      where: { id: "seed-task-backlog" },
      update: {
        projectId: project.id,
        title: "Review the project brief",
        status: "BACKLOG",
        priority: "HIGH",
        position: 0,
        createdById: user.id,
        assigneeId: user.id,
      },
      create: {
        id: "seed-task-backlog",
        projectId: project.id,
        title: "Review the project brief",
        status: "BACKLOG",
        priority: "HIGH",
        position: 0,
        createdById: user.id,
        assigneeId: user.id,
      },
    });

    await tx.task.upsert({
      where: { id: "seed-task-todo" },
      update: {
        projectId: project.id,
        title: "Prepare the first milestone",
        status: "TODO",
        priority: "MEDIUM",
        position: 1,
        createdById: user.id,
        assigneeId: user.id,
      },
      create: {
        id: "seed-task-todo",
        projectId: project.id,
        title: "Prepare the first milestone",
        status: "TODO",
        priority: "MEDIUM",
        position: 1,
        createdById: user.id,
        assigneeId: user.id,
      },
    });
  });
};

try {
  await seed();
  console.log("Development database seeded successfully.");
} finally {
  await db.$disconnect();
}
