import { completeAuthRedirect } from "@/lib/auth/complete"

export async function GET(request: Request) {
  return completeAuthRedirect(request)
}
