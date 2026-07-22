export type EphemeralEmail = {
  gmailMessageId: string;
  gmailThreadId?: string;
  receivedAt: Date;
  headers: ReadonlyMap<string, string[]>;
};

export type EmailApplication = {
  id: string;
  handlerVersion: string;
  enabled: (accountId: string) => Promise<boolean>;
  handle: (input: { accountId: string; sourceId: string; email: EphemeralEmail }) => Promise<void>;
};

// This deliberately persists no message fields. It proves the generic dispatch boundary
// before application-specific handlers (such as Deal Me In) are introduced.
const sourceIndex: EmailApplication = {
  id: 'source-index',
  handlerVersion: '1',
  enabled: async () => true,
  handle: async () => undefined,
};

const applications = new Map([[sourceIndex.id, sourceIndex]]);

export function getEmailApplication(id: string) {
  return applications.get(id) ?? null;
}

export function listEmailApplications() {
  return [...applications.values()].map(({ id, handlerVersion }) => ({ id, handlerVersion }));
}
