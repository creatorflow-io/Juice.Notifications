import { Type } from '@angular/core';
import { of, throwError } from 'rxjs';
import { AllowlistPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/allowlist.page';
import { ApplicationsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/applications.page';
import { CorrelationsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/correlations.page';
import { DeliveriesPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/deliveries.page';
import { DisplayGroupsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/display-groups.page';
import { EscalationPoliciesPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/escalation-policies.page';
import { GroupsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/groups.page';
import { IntegrationsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/integrations.page';
import { MutesPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/mutes.page';
import { NotificationsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/notifications.page';
import { ResolversPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/resolvers.page';
import { RoutesPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/routes.page';
import { StormsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/storms.page';
import { SubscribersPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/subscribers.page';
import { TopicsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/topics.page';
import { TypesPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/types.page';
import { ApplicationPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/application.page';
import { CorrelationPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/correlation.page';
import { DeliveryPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/delivery.page';
import { IntegrationPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/integration.page';
import { OverviewPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/overview.page';
import { SettingsPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/settings.page';
import { SubscriberPage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/subscriber.page';
import { TypePage } from '../../../projects/juice-js/notifications-admin/src/lib/pages/type.page';
import { byId, hasId, render, root, settle } from './harness';

const page = { items: [], next: null };

/** Each list page: its page, the read it makes, what that read returns when empty, the error's test id and the text of its empty row. */
const pages: [string, Type<unknown>, string, unknown, string, string, boolean?][] = [
  ['routes', RoutesPage, 'routes', [], 'routes-error', 'No routes yet.'],
  ['allowlist', AllowlistPage, 'allowlist', [], 'allowlist-error', 'No private destinations are allowed.'],
  ['applications', ApplicationsPage, 'applications', [], 'applications-error', 'No applications yet.', true],
  ['correlations', CorrelationsPage, 'correlations', page, 'correlations-error', 'No correlations match.'],
  ['deliveries', DeliveriesPage, 'deliveries', page, 'deliveries-error', 'No deliveries match.'],
  ['display groups', DisplayGroupsPage, 'displayGroups', [], 'groups-error', 'No groups.'],
  ['escalation policies', EscalationPoliciesPage, 'escalationPolicies', [], 'policies-error', 'No escalation policies yet.'],
  ['groups', GroupsPage, 'groups', [], 'groups-error', 'No groups yet.'],
  ['integrations', IntegrationsPage, 'integrations', [], 'integrations-error', 'No integrations yet.'],
  ['mutes', MutesPage, 'mutes', [], 'mutes-error', 'Nothing is muted.'],
  ['notifications', NotificationsPage, 'notifications', page, 'notifications-error', 'No notifications match.'],
  ['resolvers', ResolversPage, 'resolvers', [], 'resolvers-error', 'No resolvers yet'],
  ['storms', StormsPage, 'storms', [], 'storms-error', 'No storm now.'],
  ['subscribers', SubscribersPage, 'subscribers', [], 'subscribers-error', 'No subscribers match.'],
  ['topics', TopicsPage, 'topics', [], 'topics-error', 'No topics yet.'],
  ['types', TypesPage, 'types', [], 'types-error', 'No types yet'],
];

describe('a list that could not be read', () => {
  it.each(pages)('%s_LoadFails_ShowsTheErrorWithRetry_NotTheEmptyRow_AndRetryReads', async (_name, component, read, empty, errorId, emptyText, noTenant) => {
    const api = vi.fn()
      .mockReturnValueOnce(throwError(() => Object.assign(new Error('The store is down.'), { status: 500 })))
      .mockReturnValue(of(empty));
    const f = await render(component, { [read]: api }, noTenant ? { tenantId: undefined } : {});
    const text = () => root(f).textContent ?? '';

    // The error, as an alert with a Retry in the tab order, and no "none yet" next to it.
    const alert = byId(f, errorId).querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain('The store is down.');
    expect(text()).not.toContain(emptyText);
    const retry = byId(f, errorId).querySelector<HTMLButtonElement>('button[data-testid="retry-load"]')!;
    expect(retry.tagName).toBe('BUTTON');
    expect(retry.tabIndex).toBeGreaterThanOrEqual(0);
    // Showing the error takes no focus.
    expect(root(f).contains(document.activeElement) && document.activeElement !== document.body).toBe(false);

    retry.click();
    await settle(f);
    expect(api).toHaveBeenCalledTimes(2);
    expect(hasId(f, errorId)).toBe(false);
    expect(text()).toContain(emptyText);
  });
});

/** Each detail page: its page, the read it makes, its inputs, the error's test id, and (if it has one) the "not found" text that must not show beside the error. */
const details: [string, Type<unknown>, string, Record<string, unknown>, string, string?][] = [
  ['application', ApplicationPage, 'application', { tenantId: undefined, key: 'app' }, 'application-error'],
  ['correlation', CorrelationPage, 'correlation', { application: 'app', key: 'k' }, 'correlation-error'],
  ['delivery', DeliveryPage, 'delivery', { id: 'd1' }, 'delivery-error'],
  ['integration', IntegrationPage, 'integrations', { key: 'hook' }, 'integration-error', 'There is no integration'],
  ['overview', OverviewPage, 'overview', {}, 'overview-error'],
  ['settings', SettingsPage, 'settings', {}, 'settings-error'],
  ['subscriber', SubscriberPage, 'subscriber', { id: 's1' }, 'subscriber-error'],
  ['type', TypePage, 'type', { key: 'order.created' }, 'type-error'],
];

describe('a page whose read failed', () => {
  it.each(details)('%s_ReadFails_ShowsTheErrorWithRetry_AndRetryReadsAgain', async (_name, component, read, inputs, errorId, missingText) => {
    const api = vi.fn()
      .mockReturnValueOnce(throwError(() => Object.assign(new Error('The store is down.'), { status: 500 })))
      // The read after Retry: the integration list comes back empty (its page then says "not found"); the others fail again, which is enough to see it was asked.
      .mockReturnValue(missingText ? of([]) : throwError(() => Object.assign(new Error('Still down.'), { status: 500 })));
    const f = await render(component, { [read]: api }, inputs);
    const text = () => root(f).textContent ?? '';

    const alert = byId(f, errorId).querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain('The store is down.');
    if (missingText) expect(text()).not.toContain(missingText);
    const retry = byId(f, errorId).querySelector<HTMLButtonElement>('button[data-testid="retry-load"]')!;
    expect(retry.tagName).toBe('BUTTON');

    retry.click();
    await settle(f);
    expect(api).toHaveBeenCalledTimes(2);
    if (missingText) expect(text()).toContain(missingText);
    else expect(byId(f, errorId).querySelector('[role="alert"]')!.textContent).toContain('Still down.');
  });
});
