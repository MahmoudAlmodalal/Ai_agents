/** The six UI routes shown in the BorrowHub screen inventory teaching case.
 * These are not routes of the course site or backend API endpoints.
 */
export const BORROWHUB_SCREEN_ROUTES = {
  'SCR-01': '/',
  'SCR-02': '/equipment',
  'SCR-03': '/equipment/[id]',
  'SCR-04': '/dashboard/loans',
  'SCR-05': '/staff/requests',
  'SCR-06': '/staff/inspections',
} as const;
