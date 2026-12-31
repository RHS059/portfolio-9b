import { post, deny, options } from "../../../../lib/spine.mjs"

export const runtime = "nodejs"
export const maxDuration = 30
export async function POST(request: Request) { return post(request) }
export function OPTIONS(request: Request) { return options(request) }
export function GET(request: Request) { return deny(request) }
export function DELETE(request: Request) { return deny(request) }
