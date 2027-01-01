export type TaskState = 'backlog' | 'ready' | 'in_progress' | 'blocked' | 'completed' | 'canceled';

export interface ProjectTaskSnapshot {
  readonly id: string;
  readonly projectId: string;
  readonly state: TaskState;
  readonly revision: number;
  readonly dependencyIds: readonly string[];
  readonly completedAt?: string;
  readonly blockedReasonCode?: string;
  readonly cancellationReasonCode?: string;
}

export interface TaskDependencySnapshot {
  readonly id: string;
  readonly state: TaskState;
}

export interface TaskLifecyclePolicy {
  readonly version: string;
  readonly transitions: Readonly<Record<TaskState, readonly TaskState[]>>;
  readonly blockedReasonCodes: ReadonlySet<string>;
  readonly cancellationReasonCodes: ReadonlySet<string>;
  readonly requireBlockedReason: boolean;
  readonly requireCancellationReason: boolean;
}

export interface TransitionTaskCommand {
  readonly commandId: string;
  readonly actorId: string;
  readonly expectedRevision: number;
  readonly targetState: TaskState;
  readonly occurredAt: string;
  readonly blockedReasonCode?: string;
  readonly cancellationReasonCode?: string;
}

export const PROJECT_PERMISSIONS = {
  createProject: 'projects.project.create',
  readProject: 'projects.project.read',
  createTask: 'projects.task.create',
  transitionTask: 'projects.task.transition',
  manageDependencies: 'projects.task.dependencies.manage',
} as const;

export type TaskDecisionReason =
  | 'allowed'
  | 'dependency_incomplete'
  | 'duplicate_command'
  | 'invalid_input'
  | 'invalid_transition'
  | 'policy_unavailable'
  | 'stale_revision';

export interface TaskTransitionedEvent {
  readonly type: 'projects.task.transitioned';
  readonly eventVersion: 1;
  readonly commandId: string;
  readonly actorId: string;
  readonly projectId: string;
  readonly taskId: string;
  readonly previousState: TaskState;
  readonly nextState: TaskState;
  readonly revision: number;
  readonly occurredAt: string;
  readonly policyVersion: string;
  readonly blockedReasonCode?: string;
  readonly cancellationReasonCode?: string;
}

export type TaskTransitionDecision =
  | {
      readonly allowed: false;
      readonly reason: Exclude<TaskDecisionReason, 'allowed'>;
      readonly policyVersion?: string;
    }
  | {
      readonly allowed: true;
      readonly reason: 'allowed';
      readonly next: ProjectTaskSnapshot;
      readonly event: TaskTransitionedEvent;
    };

const identifier = /^[A-Za-z0-9][A-Za-z0-9_.:-]{7,127}$/;
const reasonCode = /^[a-z][a-z0-9_.-]{2,63}$/;
const states: readonly TaskState[] = [
  'backlog',
  'ready',
  'in_progress',
  'blocked',
  'completed',
  'canceled',
];

function isState(value: unknown): value is TaskState {
  return states.includes(value as TaskState);
}

function validIsoTimestamp(value: string): boolean {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString() === value;
}

function validReasonSet(value: ReadonlySet<string>): boolean {
  return (
    value instanceof Set && value.size <= 100 && [...value].every((code) => reasonCode.test(code))
  );
}

function validPolicy(policy: TaskLifecyclePolicy): boolean {
  if (
    !reasonCode.test(policy.version) ||
    typeof policy.requireBlockedReason !== 'boolean' ||
    typeof policy.requireCancellationReason !== 'boolean' ||
    !validReasonSet(policy.blockedReasonCodes) ||
    !validReasonSet(policy.cancellationReasonCodes)
  )
    return false;
  for (const state of states) {
    const targets = policy.transitions[state];
    if (
      !Array.isArray(targets) ||
      targets.length > states.length - 1 ||
      targets.some((target) => !isState(target) || target === state) ||
      new Set(targets).size !== targets.length
    )
      return false;
  }
  return true;
}

function validTask(task: ProjectTaskSnapshot): boolean {
  if (
    !identifier.test(task.id) ||
    !identifier.test(task.projectId) ||
    !isState(task.state) ||
    !Number.isSafeInteger(task.revision) ||
    task.revision < 0 ||
    task.revision === Number.MAX_SAFE_INTEGER ||
    !Array.isArray(task.dependencyIds) ||
    task.dependencyIds.length > 100 ||
    new Set(task.dependencyIds).size !== task.dependencyIds.length ||
    task.dependencyIds.some((id) => !identifier.test(id) || id === task.id)
  )
    return false;
  if (task.state === 'completed')
    return (
      task.completedAt !== undefined &&
      validIsoTimestamp(task.completedAt) &&
      task.blockedReasonCode === undefined &&
      task.cancellationReasonCode === undefined
    );
  if (task.completedAt !== undefined) return false;
  if (task.state === 'blocked')
    return (
      (task.blockedReasonCode === undefined || reasonCode.test(task.blockedReasonCode)) &&
      task.cancellationReasonCode === undefined
    );
  if (task.state === 'canceled')
    return (
      (task.cancellationReasonCode === undefined || reasonCode.test(task.cancellationReasonCode)) &&
      task.blockedReasonCode === undefined
    );
  return task.blockedReasonCode === undefined && task.cancellationReasonCode === undefined;
}

function validDependencies(
  task: ProjectTaskSnapshot,
  dependencies: readonly TaskDependencySnapshot[],
): boolean {
  if (!Array.isArray(dependencies)) return false;
  if (dependencies.length !== task.dependencyIds.length) return false;
  const expected = new Set(task.dependencyIds);
  const observed = new Set<string>();
  for (const dependency of dependencies) {
    if (
      !identifier.test(dependency.id) ||
      !isState(dependency.state) ||
      !expected.has(dependency.id) ||
      observed.has(dependency.id)
    )
      return false;
    observed.add(dependency.id);
  }
  return observed.size === expected.size;
}

function deny(
  reason: Exclude<TaskDecisionReason, 'allowed'>,
  policy?: TaskLifecyclePolicy,
): TaskTransitionDecision {
  return {
    allowed: false,
    reason,
    ...(policy?.version ? { policyVersion: policy.version } : {}),
  };
}

export function decideTaskTransition(input: {
  readonly task: ProjectTaskSnapshot;
  readonly dependencies: readonly TaskDependencySnapshot[];
  readonly command: TransitionTaskCommand;
  readonly policy?: TaskLifecyclePolicy;
  readonly processedCommandIds?: ReadonlySet<string>;
}): TaskTransitionDecision {
  const { task, dependencies, command, policy } = input;
  if (!policy || !validPolicy(policy)) return deny('policy_unavailable');
  if (
    !validTask(task) ||
    !validDependencies(task, dependencies) ||
    !identifier.test(command.commandId) ||
    !identifier.test(command.actorId) ||
    !Number.isSafeInteger(command.expectedRevision) ||
    command.expectedRevision < 0 ||
    !isState(command.targetState) ||
    !validIsoTimestamp(command.occurredAt)
  )
    return deny('invalid_input', policy);
  if (input.processedCommandIds?.has(command.commandId)) return deny('duplicate_command', policy);
  if (command.expectedRevision !== task.revision) return deny('stale_revision', policy);
  if (!policy.transitions[task.state].includes(command.targetState))
    return deny('invalid_transition', policy);
  if (
    command.targetState === 'completed' &&
    dependencies.some((dependency) => dependency.state !== 'completed')
  )
    return deny('dependency_incomplete', policy);

  if (command.targetState === 'blocked') {
    const code = command.blockedReasonCode;
    if (
      (policy.requireBlockedReason && !code) ||
      (code !== undefined && !policy.blockedReasonCodes.has(code))
    )
      return deny('invalid_input', policy);
  } else if (command.blockedReasonCode !== undefined) return deny('invalid_input', policy);

  if (command.targetState === 'canceled') {
    const code = command.cancellationReasonCode;
    if (
      (policy.requireCancellationReason && !code) ||
      (code !== undefined && !policy.cancellationReasonCodes.has(code))
    )
      return deny('invalid_input', policy);
  } else if (command.cancellationReasonCode !== undefined) return deny('invalid_input', policy);

  const revision = task.revision + 1;
  const next: ProjectTaskSnapshot = {
    id: task.id,
    projectId: task.projectId,
    state: command.targetState,
    revision,
    dependencyIds: task.dependencyIds,
    ...(command.targetState === 'completed' ? { completedAt: command.occurredAt } : {}),
    ...(command.blockedReasonCode ? { blockedReasonCode: command.blockedReasonCode } : {}),
    ...(command.cancellationReasonCode
      ? { cancellationReasonCode: command.cancellationReasonCode }
      : {}),
  };
  const event: TaskTransitionedEvent = {
    type: 'projects.task.transitioned',
    eventVersion: 1,
    commandId: command.commandId,
    actorId: command.actorId,
    projectId: task.projectId,
    taskId: task.id,
    previousState: task.state,
    nextState: command.targetState,
    revision,
    occurredAt: command.occurredAt,
    policyVersion: policy.version,
    ...(command.blockedReasonCode ? { blockedReasonCode: command.blockedReasonCode } : {}),
    ...(command.cancellationReasonCode
      ? { cancellationReasonCode: command.cancellationReasonCode }
      : {}),
  };
  return { allowed: true, reason: 'allowed', next, event };
}
