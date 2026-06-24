import { NextResponse } from "next/server";
import { cerrarSesion } from "@/lib/session";

export async function GET(req: Request) {
  await cerrarSesion();
  return NextResponse.redirect(new URL("/login", req.url));
}
