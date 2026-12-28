import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { routing } from "@/i18n/routing";

type WebhookPayload = {
  _type?: string;
};

// Called by a Sanity webhook on publish/update/delete so static pages update even when no visitor
// has the site open for <SanityLive />.
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { message: "Revalidation unavailable: SANITY_REVALIDATE_SECRET is not set" },
      { status: 503 },
    );
  }

  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(request, secret);

    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }

    if (!body?._type) {
      return NextResponse.json({ message: "Bad request: missing document _type" }, { status: 400 });
    }

    revalidateTag("sanity", { expire: 0 });
    revalidatePath("/", "layout");
    for (const locale of routing.locales) {
      revalidatePath(`/${locale}`, "layout");
      revalidatePath(`/${locale}/opengraph-image`);
    }

    return NextResponse.json({ revalidated: true, type: body._type });
  } catch (error) {
    console.error("Sanity revalidation failed:", error);
    return NextResponse.json({ message: "Revalidation failed" }, { status: 500 });
  }
}
