import "server-only";
// Confirmation emails go out through Resend once RESEND_API_KEY is set (see README). Until then this is a no-op,
// and the customer still gets their booking page with the private link.
export async function notifyNewBooking(ref: string) {
  if (!process.env.RESEND_API_KEY) return;
  // implemented when the Resend account exists
  void ref;
}
