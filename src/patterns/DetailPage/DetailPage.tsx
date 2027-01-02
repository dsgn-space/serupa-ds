'use client';
import * as React from 'react';
import { Heading } from '../../components/Heading/Heading';
import { Avatar } from '../../components/Avatar/Avatar';
import { Checkbox } from '../../components/Checkbox/Checkbox';
import { Icon } from '../../components/Icon/Icon';
import { Progress } from '../../components/Progress/Progress';
import { Button } from '../../components/Button/Button';
import { Card } from '../../components/Card/Card';
import { Link } from '../../components/Link/Link';
import { Dialog } from '../../components/Dialog/Dialog';
import { InlineEdit } from '../../components/InlineEdit/InlineEdit';
import { DescriptionList, DescriptionItem } from '../../components/DescriptionList/DescriptionList';
import { Tabs, TabList, Tab, TabPanel } from '../../components/Tabs/Tabs';
import { TypeToConfirm } from '../../components/TypeToConfirm/TypeToConfirm';
import { Toaster, toast } from '../../components/Toast/Toast';
import { Alert } from '../../components/Alert/Alert';
import { formatNumber } from '../../components/FormattedNumber/formatNumber';
import { useLocale } from '../../internal/provider';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { PageHeader } from '../../blocks/PageHeader/PageHeader';
import { EmptyLoadFailed } from '../../blocks/EmptyStates/EmptyStates';
import { formatDate } from '../../components/FormattedDate/FormattedDate';
import { OfflineBanner } from '../../components/OfflineBanner/OfflineBanner';
import { Stack } from '../../components/Stack/Stack';
import { ANA, BUDI, CHEN } from './detailPagePictures';
import { Workspace } from '../../blocks/Workspace/Workspace';

/* Detail page: one thing (a project) with where it sits, its name and details editable in place, its parts in tabs,
   small removals that can be undone, and a delete that can't, behind typing its name. For an app to copy. What it
   carries (WCAG 2.2):
   - 2.4.8, 1.3.1: a breadcrumb says where the page sits, the h1 is the project's name, and each tab's panel is
     named by its tab.
   - 3.3.4: removing a task happens at once with Undo in a toast, and is done for good only when the toast goes;
     deleting the project, which can't be undone, asks for its name first, in a dialog that says what will be lost.
   - 2.4.3: after a removal, focus goes to the next task (or the list's heading), never to the top of the page; after
     the delete, to the h1 of the page that says it's gone.
   - 4.1.3: the toast says what was removed; a saved name is shown in the h1 at once.
   - 3.3.1: a name left empty says so, and the old name stays; a delete that fails says so in the dialog, which stays
     open with focus on its button, so it can be tried again.
   - 1.3.1, 1.4.10: a supporting pane (`aside`), such as the project's activity, is a complementary landmark named by
     its heading; it sits beside the tabs on a wide screen and drops below them on a narrow one, in reading order.
   Storing the changes is the app's job: onRename, onRemoveTask and onDelete get them. */

export interface ProjectTask {
  id: string;
  title: string;
  /** It's done. */
  done?: boolean | undefined;
  /** Who has it, and their photo. */
  who?: string | undefined;
  photo?: string | undefined;
}
export interface Project { name: string; description: string; owner: string;
  /** The owner's photo; without one, their initials. */
  ownerPhoto?: string | undefined; created: string;
  /** The day it should be done. */
  due?: string | undefined; tasks: readonly ProjectTask[] }

export interface DetailPageProps {
  /** The project shown. Default: a demo project. */
  project?: Project | undefined;
  /** A new name or description was saved. */
  onRename?: ((field: 'name' | 'description', value: string) => void) | undefined;
  /** A task was ticked, or unticked. */
  onTaskDone?: ((id: string, done: boolean) => void) | undefined;
  /** A removed task's toast closed without Undo: remove it for good. */
  onRemoveTask?: ((id: string) => void) | undefined;
  /** The project's name was typed and Delete pressed. Return its promise, so the button shows it's busy. */
  onDelete?: (() => unknown) | undefined;
  /** Starts with the delete dialog open, as after a delete that failed: it says so, and the delete can be tried again. */
  deleteFailed?: boolean | undefined;
  /** The project is on its way: a busy placeholder for its details, named once ("Loading project"), in place of the page. Default: false. */
  loading?: boolean | undefined;
  /** The project failed to load: a "Couldn’t load this project" message with Try again, which calls onRetry, in place of the page. Default: false. */
  loadFailed?: boolean | undefined;
  /** Loads again, after a failed load. Return a promise: Try again shows it's working until it settles. */
  onRetry?: (() => void | Promise<unknown>) | undefined;
  /** A supporting pane beside the tabs from 1024px, and below them on a narrower screen: the project's activity, its
      people. Its title names the landmark. */
  aside?: { title: string; content: React.ReactNode } | undefined;
  /** Whether the app can reach its server. Left out, it follows the browser; false shows “You’re offline” at the top of
      the page, with what still works. */
  online?: boolean | undefined;
}

const demo: Project = {
  name: 'Website redesign', description: 'New pages for the marketing site, with the updated brand.', owner: 'Ana Lima', ownerPhoto: ANA, created: '2026-09-14', due: '2026-12-11',
  tasks: [
    { id: 't1', title: 'Draft the home page copy', done: true, who: 'Ana Lima', photo: ANA }, { id: 't2', title: 'Pick the photos', done: true, who: 'Budi Santoso', photo: BUDI },
    { id: 't3', title: 'Review the pricing page', who: 'Chen Wei', photo: CHEN }, { id: 't4', title: 'Check the forms with a screen reader', who: 'Ana Lima', photo: ANA },
  ],
};

// "14 September 2026" in the reader's locale for "2026-09-14", read as that calendar day wherever the reader is;
// anything else as it came.
function day(iso: string, locale: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  return formatDate(iso, locale, { dateStyle: 'long' }) || iso;
}

const english = /* @__PURE__ */ new Intl.PluralRules('en');

/** The detail page: the app’s frame, then main with the breadcrumb, the h1, the tabs and the danger zone. */
export function DetailPage({ project = demo, onRename, onTaskDone, onRemoveTask, onDelete, deleteFailed, loading = false, loadFailed = false, onRetry, aside, online }: DetailPageProps) {
  const [name, setName] = React.useState(project.name);
  const [description, setDescription] = React.useState(project.description);
  // A new name or description from the app (another project opened, or the saved one coming back) replaces the one
  // shown; one the app passes again unchanged keeps an edit it hasn't stored yet.
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(new Set());
  const [asking, setAsking] = React.useState(!!deleteFailed);
  const [deleted, setDeleted] = React.useState(false);
  const [failed, setFailed] = React.useState(!!deleteFailed);
  const [given, setGiven] = React.useState({ name: project.name, description: project.description });
  if (given.name !== project.name || given.description !== project.description) {
    setGiven({ name: project.name, description: project.description });
    // A name that isn't the one just saved here is another project: its tasks, its delete, none of the last one's.
    if (given.name !== project.name && name !== project.name) { setHidden(new Set()); setAsking(false); setDeleted(false); setFailed(false); }
    if (given.name !== project.name) setName(project.name);
    if (given.description !== project.description) setDescription(project.description);
  }
  const locale = useLocale();
  // The Undo toasts still open, and whether the project is gone: once it is, they close without removing anything,
  // since the delete took their tasks with it.
  const pending = React.useRef(new Set<string>());
  const gone = React.useRef(false);
  const tasksHeading = React.useRef<HTMLHeadingElement>(null);
  const goneHeading = React.useRef<HTMLHeadingElement>(null);
  const tasks = project.tasks.filter((t) => !hidden.has(t.id));
  const [ticked, setTicked] = React.useState<Readonly<Record<string, boolean>>>({});
  const isDone = (t: ProjectTask) => ticked[t.id] ?? !!t.done;
  const tick = (t: ProjectTask) => (on: boolean) => { setTicked((now) => ({ ...now, [t.id]: on })); onTaskDone?.(t.id, on); };
  const done = tasks.filter(isDone).length, next = tasks.filter((t) => !isDone(t));
  const later = (f: () => void) => requestAnimationFrame(f);
  const removeButton = (id: string) => () => document.getElementById(`task-${id}`)?.focus();

  React.useEffect(() => { if (deleted) goneHeading.current?.focus(); else gone.current = false; }, [deleted]);   // another project isn't gone
  // Whether the delete dialog is open now, for a delete that ends after it was closed.
  const open = React.useRef(asking);
  React.useEffect(() => { open.current = asking; }, [asking]);

  const remove = (t: ProjectTask) => {
    const at = tasks.indexOf(t), next = tasks[at + 1] || tasks[at - 1];
    setHidden((h) => new Set(h).add(t.id));
    later(next ? removeButton(next.id) : () => tasksHeading.current?.focus());
    const id: string = toast.undo({
      title: `Removed “${t.title}”`,
      commit: () => { pending.current.delete(id); if (!gone.current) onRemoveTask?.(t.id); },
      onUndo: () => { pending.current.delete(id); setHidden((h) => { const n = new Set(h); n.delete(t.id); return n; }); later(removeButton(t.id)); },
    });
    pending.current.add(id);
  };
  // Saved without the spaces around it, as the check reads it.
  const save = (field: 'name' | 'description', set: (v: string) => void) => (v: string) => { const kept = v.trim(); set(kept); onRename?.(field, kept); };
  // A delete that fails, by rejecting or by throwing, keeps the dialog open and says so, instead of leaving the error
  // unhandled. The promise goes back to the button, which shows it's busy while a slow delete runs.
  const confirm = () => {
    setFailed(false);
    return Promise.resolve().then(() => onDelete?.()).then(() => {
      gone.current = true;
      for (const id of [...pending.current]) toast.dismiss(id);
      setAsking(false);
      setDeleted(true);
    }, () => { if (open.current) setFailed(true); });   // a failure after the dialog was closed isn't shown on the next one
  };
  const ask = (on: boolean) => { setAsking(on); if (!on) setFailed(false); };
  // What the dialog says will be lost: the tasks still there, with the word that fits the number: the words are
  // English, so the rule is too; an app translating them passes its own locale.
  const lost = tasks.length
    ? `its ${formatNumber(tasks.length, locale)} ${english.select(tasks.length) === 'one' ? 'task' : 'tasks'} and files`
    : 'its files';

  return (
    <Workspace current="Projects" busy={loading && !loadFailed}>
        <Stack gap={6}>
          <OfflineBanner online={online} placement="inline">This is the project as it was when the page loaded. Changes need a connection.</OfflineBanner>
          {loadFailed || loading ? (
            // The name isn't known yet, so the h1 says only what the page is; the way back stays.
            <>
              <Link href="#projects">Back to projects</Link>
              <Heading level={1} className="sr-only">Project</Heading>
              {loadFailed ? <EmptyLoadFailed title="Couldn’t load this project" onRetry={onRetry} headingLevel={2} />
                : <Card><Skeleton shape="text" lines={4} label="Loading project" /></Card>}
            </>
          ) : deleted ? (
            <div className="flex flex-col gap-3">
              <Heading level={1} ref={goneHeading} tabIndex={-1} className="outline-none">{name} was deleted</Heading>
              <p className="m-0 text-fg-secondary">Its tasks and files are gone too.</p>
              <Link href="#projects">Back to projects</Link>
            </div>
          ) : (
            <>
              <PageHeader breadcrumb={[{ label: 'Projects', href: '#projects' }, { label: name }]} title={name} description={description}
                primary={{ label: 'Share', icon: 'ios_share', href: '#share' }} />

              <div className={aside ? 'grid grid-cols-1 items-start gap-6 lg:grid-cols-3' : 'contents'}>
              <Tabs defaultValue="overview" className={aside ? 'min-w-0 lg:col-span-2' : undefined}>
                <TabList aria-label="Project">
                  <Tab value="overview">Overview</Tab>
                  <Tab value="tasks">Tasks</Tab>
                  <Tab value="settings">Settings</Tab>
                </TabList>

                <TabPanel value="overview" className="pt-4">
                  <div className={aside ? 'flex flex-col gap-6' : 'grid grid-cols-1 items-start gap-6 lg:grid-cols-5'}>
                  <Card className="lg:col-span-3">
                    <Heading level={2} size="lg">Progress</Heading>
                    {tasks.length ? <Progress value={done} max={tasks.length} label="Tasks" formatValue={() => `${formatNumber(done, locale)} of ${formatNumber(tasks.length, locale)} done`} showValue /> : <p className="m-0 text-fg-secondary">No tasks yet.</p>}
                    {next.length ? (
                      <>
                        <Heading level={3} size="base">Up next</Heading>
                        <ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
                          {next.slice(0, 3).map((t) => (
                            <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                              <span className="min-w-0">{t.title}</span>{t.who ? <Avatar size="xs" name={t.who} src={t.photo} /> : null}
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : tasks.length ? <p className="m-0 flex items-center gap-2"><Icon name="check_circle" size="md" />Every task is done.</p> : null}
                  </Card>
                  <Card className="lg:col-span-2">
                    <Heading level={2} size="lg">Details</Heading>
                    <DescriptionList layout="stacked">
                      <DescriptionItem term="Name">
                        <InlineEdit label="Project name" value={name} onValueChange={save('name', setName)}
                          validate={(v) => (v.trim() ? null : 'Enter a name for the project.')} />
                      </DescriptionItem>
                      <DescriptionItem term="Description"><InlineEdit label="Description" value={description} onValueChange={save('description', setDescription)} /></DescriptionItem>
                    </DescriptionList>
                    {/* The facts nobody edits here: the label at the start, the answer at the end. */}
                    <DescriptionList layout="split" className="border-t border-separator pt-4">
                      <DescriptionItem term="Owner"><span className="flex items-center gap-2"><Avatar size="xs" name={project.owner} src={project.ownerPhoto} alt="" />{project.owner}</span></DescriptionItem>
                      {project.due ? <DescriptionItem term="Due"><time dateTime={project.due}>{day(project.due, locale)}</time></DescriptionItem> : null}
                      <DescriptionItem term="Created"><time dateTime={project.created}>{day(project.created, locale)}</time></DescriptionItem>
                    </DescriptionList>
                  </Card>
                  </div>
                </TabPanel>

                <TabPanel value="tasks" className="pt-4">
                  <Card className="flex flex-col gap-4">
                    <Heading level={2} size="lg" ref={tasksHeading} tabIndex={-1} className="outline-none">Tasks ({formatNumber(tasks.length, locale)})</Heading>
                    {tasks.length ? (
                      <ul role="list" className="m-0 flex list-none flex-col divide-y divide-separator p-0">
                        {tasks.map((t) => (
                          <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                            <Checkbox checked={isDone(t)} onCheckedChange={tick(t)} className="min-w-0 grow">{t.title}</Checkbox>
                            {t.who ? <Avatar size="xs" name={t.who} src={t.photo} /> : null}
                            <Button id={`task-${t.id}`} size="sm" variant="ghost" aria-label={`Remove ${t.title}`} onClick={() => remove(t)}>Remove</Button>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="m-0 text-fg-secondary">No tasks left.</p>}
                  </Card>
                </TabPanel>

                <TabPanel value="settings" className="pt-4">
                  <section aria-labelledby="danger" className="flex flex-col gap-4 rounded-lg border border-danger bg-bg-raised p-4">
                    <Heading level={2} size="lg" id="danger">Delete this project</Heading>
                    <p className="m-0 max-w-prose">Deleting removes the project with its tasks and files for everyone. It can’t be undone.</p>
                    <div><Button destructive variant="outline" onClick={() => ask(true)}>Delete project</Button></div>
                  </section>
                </TabPanel>
              </Tabs>
              {aside ? (
                <aside aria-labelledby="detail-aside" className="flex min-w-0 flex-col gap-3">
                  <Heading level={2} size="lg" id="detail-aside">{aside.title}</Heading>
                  {aside.content}
                </aside>
              ) : null}
              </div>

              <Dialog alert open={asking} onOpenChange={ask} title={`Delete ${name}?`}
                description={`This deletes the project and ${lost} for everyone. It can’t be undone.`}>
                <div className="flex flex-col gap-4">
                  {failed ? <Alert tone="danger">Couldn’t delete {name}. Try again.</Alert> : null}
                  <TypeToConfirm phrase={name} confirmLabel="Delete this project" onConfirm={confirm} />
                </div>
              </Dialog>
            </>
          )}
        </Stack>
      <Toaster />
    </Workspace>
  );
}
