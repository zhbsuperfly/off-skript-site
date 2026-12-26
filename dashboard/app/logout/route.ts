export function GET() {
  return new Response("Signed out.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Offskript back office", charset="UTF-8"',
    },
  });
}
