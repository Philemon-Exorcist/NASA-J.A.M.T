export async function GET() {
  return Response.json({ measurementId: process.env.GA_MEASUREMENT_ID ?? "" });
}
