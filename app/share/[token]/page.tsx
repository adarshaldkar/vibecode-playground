import { db } from "@/lib/db"
import { notFound } from "next/navigation"
import { SharedPlaygroundView } from "@/features/share/components/shared-playground-view"

interface SharePageProps {
  params: Promise<{ token: string }>
}

export async function generateMetadata({ params }: SharePageProps) {
  const { token } = await params
  const playground = await db.playground.findUnique({
    where: { shareToken: token },
    select: { title: true, description: true },
  })
  return {
    title: playground ? `${playground.title} — VibeCoder` : "Shared Playground",
    description: playground?.description || "View this code playground on VibeCoder",
  }
}

export default async function SharePage({ params }: SharePageProps) {
  const { token } = await params

  const playground = await db.playground.findUnique({
    where: { shareToken: token, isPublic: true },
    include: {
      templateFiles: true,
      user: { select: { name: true, image: true } },
    },
  })

  if (!playground) {
    notFound()
  }

  return <SharedPlaygroundView playground={playground} />
}
