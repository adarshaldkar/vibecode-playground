import { type NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { auth } from "@/auth"
import crypto from "crypto"

// GET /api/share/[id] — get share status
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()

  const playground = await db.playground.findUnique({
    where: { id },
    select: { id: true, isPublic: true, shareToken: true, userId: true, title: true },
  })

  if (!playground) {
    return NextResponse.json({ error: "Playground not found" }, { status: 404 })
  }

  return NextResponse.json({
    isPublic: playground.isPublic,
    shareToken: playground.shareToken,
    shareUrl: playground.shareToken
      ? `${request.nextUrl.origin}/share/${playground.shareToken}`
      : null,
  })
}

// POST /api/share/[id] — toggle public and generate share token
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const playground = await db.playground.findUnique({
    where: { id },
    select: { userId: true, isPublic: true, shareToken: true },
  })

  if (!playground) {
    return NextResponse.json({ error: "Playground not found" }, { status: 404 })
  }

  if (playground.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const body = await request.json().catch(() => ({}))
  const makePublic = body.isPublic ?? !playground.isPublic

  // Generate a token if making public and one doesn't exist
  const shareToken = makePublic
    ? (playground.shareToken || crypto.randomBytes(16).toString("hex"))
    : playground.shareToken // Keep token even when made private (for re-enabling)

  const updated = await db.playground.update({
    where: { id },
    data: {
      isPublic: makePublic,
      shareToken,
    },
    select: { isPublic: true, shareToken: true },
  })

  return NextResponse.json({
    isPublic: updated.isPublic,
    shareToken: updated.shareToken,
    shareUrl: updated.shareToken
      ? `${request.nextUrl.origin}/share/${updated.shareToken}`
      : null,
  })
}
