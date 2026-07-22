import { auth } from '@/auth';

export default auth(request => {
  const isPublicPage = request.nextUrl.pathname === '/sign-in' || request.nextUrl.pathname === '/unauthorized';
  const isAuthRoute = request.nextUrl.pathname.startsWith('/api/auth');
  if (!request.auth && !isPublicPage && !isAuthRoute) return Response.redirect(new URL('/sign-in', request.nextUrl));
});

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
