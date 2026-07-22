import { auth } from '#/auth';

export default auth(request => {
  const isPublicPage = request.nextUrl.pathname === '/sign-in' || request.nextUrl.pathname === '/unauthorized';
  const isAuthRoute = request.nextUrl.pathname.startsWith('/api/auth');
  const isServiceRoute = request.nextUrl.pathname === '/api/gmail/events' || request.nextUrl.pathname === '/api/cron/gmail-watches';
  if (!request.auth && !isPublicPage && !isAuthRoute && !isServiceRoute) return Response.redirect(new URL('/sign-in', request.nextUrl));
});

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
