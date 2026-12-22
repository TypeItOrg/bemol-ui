import { sendContactRequest } from "@features/contact/services/send-contact-request.service";

export async function POST(request: Request): Promise<Response> {
  return sendContactRequest(request);
}
